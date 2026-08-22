$chromeProcesses = Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" |
    Where-Object {
        $_.CommandLine -like '*remote-debugging-port=9222*'
    }

if ($chromeProcesses) {

    Write-Host "Closing debug Chrome gracefully..."

    foreach ($chrome in $chromeProcesses) {
        try {
            $process = Get-Process -Id $chrome.ProcessId -ErrorAction SilentlyContinue

            if ($process) {
                $process.CloseMainWindow() | Out-Null
            }
        }
        catch {
            Write-Host "Could not gracefully close Chrome process $($chrome.ProcessId)"
        }
    }

    # Give Chrome time to shut down normally
    Start-Sleep -Seconds 2

    # Check whether any debug Chrome processes remain
    $remainingProcesses = Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" |
        Where-Object {
            $_.CommandLine -like '*remote-debugging-port=9222*'
        }

    # Force-kill only if necessary
    foreach ($chrome in $remainingProcesses) {

        Write-Host "Force stopping remaining Chrome process: $($chrome.ProcessId)"

        taskkill /PID $chrome.ProcessId /T /F 2>$null
    }
}
else {
    Write-Host "No debug Chrome process found."
}