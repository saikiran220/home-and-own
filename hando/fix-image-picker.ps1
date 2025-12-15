# Fix react-native-image-picker Metro bundler issue
Write-Host "Fixing react-native-image-picker issue..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Clear Metro cache
Write-Host "Step 1: Clearing Metro cache..." -ForegroundColor Yellow
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\Temp\metro-*" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\Temp\haste-map-*" -ErrorAction SilentlyContinue
Write-Host "✓ Metro cache cleared" -ForegroundColor Green
Write-Host ""

# Step 2: Verify package is installed
Write-Host "Step 2: Verifying package installation..." -ForegroundColor Yellow
if (Test-Path "node_modules\react-native-image-picker") {
    Write-Host "✓ Package found in node_modules" -ForegroundColor Green
} else {
    Write-Host "✗ Package NOT found - installing..." -ForegroundColor Red
    npm install react-native-image-picker --save
}
Write-Host ""

# Step 3: Instructions
Write-Host "Step 3: Next steps:" -ForegroundColor Yellow
Write-Host "  1. Stop Metro bundler (Ctrl+C if running)" -ForegroundColor White
Write-Host "  2. Run: npm start -- --reset-cache" -ForegroundColor Cyan
Write-Host "  3. In a new terminal, rebuild Android app:" -ForegroundColor White
Write-Host "     npm run android" -ForegroundColor Cyan
Write-Host ""
Write-Host "Note: react-native-image-picker requires native code, so you MUST rebuild the app." -ForegroundColor Yellow
Write-Host ""

