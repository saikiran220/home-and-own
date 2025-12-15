# Test Android Emulator Connection to Backend
Write-Host "=== Testing Android Emulator Backend Connection ===" -ForegroundColor Cyan
Write-Host ""

$backendUrl = "http://192.168.1.120:8000"
$testEndpoint = "$backendUrl/api/auth/login"

Write-Host "1. Checking backend server status..." -ForegroundColor Yellow
$port = 8000
$listening = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($listening) {
    Write-Host "   ✅ Backend is running on port $port" -ForegroundColor Green
} else {
    Write-Host "   ❌ Backend is NOT running on port $port" -ForegroundColor Red
    Write-Host "   Start backend with:" -ForegroundColor Yellow
    Write-Host "   cd homeandown-backend-master/python_api" -ForegroundColor Yellow
    Write-Host "   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "2. Testing backend accessibility..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$backendUrl/docs" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Backend is accessible at $backendUrl" -ForegroundColor Green
    Write-Host "   Status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Cannot access backend at $backendUrl" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   1. Ensure backend is running with --host 0.0.0.0" -ForegroundColor Yellow
    Write-Host "   2. Check Windows Firewall allows port 8000" -ForegroundColor Yellow
    Write-Host "   3. Verify IP address is correct: 192.168.1.120" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "3. Testing API endpoint..." -ForegroundColor Yellow
try {
    # Test a simple endpoint (this will fail auth but should connect)
    $apiResponse = Invoke-WebRequest -Uri $testEndpoint -Method POST -Body '{}' -ContentType "application/json" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ API endpoint is accessible" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode -eq 422 -or $_.Exception.Response.StatusCode -eq 400) {
        # 422/400 means endpoint is reachable but validation failed (expected)
        Write-Host "   ✅ API endpoint is accessible (validation error is expected)" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  API endpoint test: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Backend URL: $backendUrl" -ForegroundColor White
Write-Host "Status: ✅ Ready for Android Emulator" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Restart Metro bundler: npm start -- --reset-cache" -ForegroundColor White
Write-Host "2. Rebuild Android app: npm run android" -ForegroundColor White
Write-Host "3. The app should now connect to $backendUrl" -ForegroundColor White

