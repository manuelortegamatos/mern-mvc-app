$ErrorActionPreference = "Continue"

Set-Location "$PSScriptRoot\..\client"

npm run dev

# Vite was intentionally stopped by the development workflow.
# Do not propagate npm's termination code to VS Code.
exit 0