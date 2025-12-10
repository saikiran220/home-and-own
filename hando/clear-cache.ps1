# Clear Metro Bundler Cache Script
Write-Host "Clearing Metro Bundler cache..." -ForegroundColor Yellow

# Stop any running Metro processes
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force -ErrorAction SilentlyContinue

# Clear Metro cache
if (Test-Path "$env:LOCALAPPDATA\Temp\metro-*") {
    Remove-Item -Recurse -Force "$env:LOCALAPPDATA\Temp\metro-*" -ErrorAction SilentlyContinue
    Write-Host "Cleared Metro cache" -ForegroundColor Green
}

if (Test-Path "$env:LOCALAPPDATA\Temp\haste-map-*") {
    Remove-Item -Recurse -Force "$env:LOCALAPPDATA\Temp\haste-map-*" -ErrorAction SilentlyContinue
    Write-Host "Cleared Haste map cache" -ForegroundColor Green
}

# Clear watchman cache (if installed)
if (Get-Command watchman -ErrorAction SilentlyContinue) {
    watchman watch-del-all
    Write-Host "Cleared Watchman cache" -ForegroundColor Green
}

Write-Host "Cache cleared! Now run: npm start -- --reset-cache" -ForegroundColor Green










