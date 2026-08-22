$connection = Get-NetTCPConnection `
    -LocalPort 5173 `
    -State Listen `
    -ErrorAction SilentlyContinue

if ($connection) {

    $processIds = $connection |
        Select-Object -ExpandProperty OwningProcess -Unique

    foreach ($processId in $processIds) {

        Write-Host "Stopping Vite process: $processId"

        taskkill /PID $processId /T /F 2>$null
    }
}

Write-Host "Vite cleanup completed."

exit 0