$workspace = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

# Ensure no stale remote-debug Chrome is left behind
$chromeProcesses = Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" |
    Where-Object {
        $_.CommandLine -like '*remote-debugging-port=9222*'
    }

foreach ($chrome in $chromeProcesses) {
    Stop-Process -Id $chrome.ProcessId -Force -ErrorAction SilentlyContinue
}

# 1. Locate .env file (checks client\.env first, then root .env)
$envFile = Join-Path $workspace "client\.env"
if (-not (Test-Path $envFile)) {
    $envFile = Join-Path $workspace ".env"
}

$useHttps = $false
if (Test-Path $envFile) {
    $envContent = Get-Content $envFile -Raw
    if ($envContent -match '(?m)^\s*VITE_DEV_HTTPS\s*=\s*["'']?(true|1)["'']?') {
        $useHttps = $true
    }
}

# 2. Check for certificate locations
$certKey = Join-Path $workspace "certs\localhost+2-key.pem"
$certCrt = Join-Path $workspace "certs\localhost+2.pem"

$hasKey = Test-Path $certKey
$hasCrt = Test-Path $certCrt

# Diagnostic Output
Write-Host "--- HTTPS Diagnostic Output ---" -ForegroundColor Cyan
Write-Host "Target .env File Path: $envFile"
Write-Host "Target .env Exists:    $(Test-Path $envFile)"
Write-Host "Parsed VITE_DEV_HTTPS: $useHttps"
Write-Host "Cert Key Path:        $certKey"
Write-Host "Cert Key Exists:      $hasKey"
Write-Host "Cert CRT Path:        $certCrt"
Write-Host "Cert CRT Exists:      $hasCrt"
Write-Host "-------------------------------" -ForegroundColor Cyan

$proto = "http"
if ($useHttps -and $hasKey -and $hasCrt) {
    $proto = "https"
}

$url = "${proto}://localhost:5173"

Write-Host "Waiting for Vite to be ready..."
Write-Host "Checking port 5173..."

# --------------------------------------------------
# Wait for Vite
# --------------------------------------------------
$ready = $false
do {
    $connection = Test-NetConnection localhost -Port 5173 -WarningAction SilentlyContinue
    if ($connection.TcpTestSucceeded) {
        $ready = $true
        Write-Host "Vite is ready."
    } else {
        Write-Host "Vite is not ready yet. Retrying..."
        Start-Sleep -Seconds 1
    }
} while (-not $ready)

# --------------------------------------------------
# Start Chrome
# --------------------------------------------------
$chromeProfile = Join-Path $workspace ".vscode\chrome-dev-profile"

Write-Host "Starting Chrome..."
Write-Host "Chrome profile: $chromeProfile"
Write-Host "Chrome URL: $url"

Start-Process chrome.exe -ArgumentList @(
    "--remote-debugging-port=9222",
    "--remote-debugging-address=127.0.0.1",
    "--user-data-dir=$chromeProfile",
    "--no-first-run",
    "--no-default-browser-check",
    "--new-window",
    $url
)

# --------------------------------------------------
# Wait for Chrome debugging
# --------------------------------------------------
Write-Host "Waiting for Chrome debugging..."
$chromeReady = $false

do {
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:9222/json/list" -UseBasicParsing -TimeoutSec 2
        $targets = $response.Content | ConvertFrom-Json

        if ($targets.Count -gt 0) {
            $chromeReady = $true
            Write-Host "Chrome debugging is ready."
            Write-Host "Debuggable targets: $($targets.Count)"
        }
    } catch {
        Write-Host "Chrome debugging is not ready yet..."
        Start-Sleep -Milliseconds 500
    }
} while (-not $chromeReady)

Write-Host "Chrome is ready for VS Code."