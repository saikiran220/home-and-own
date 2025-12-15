# Check if backend is running
Write-Host "Checking backend server status..." -ForegroundColor Cyan

# Check if port 8000 is listening
$port = 8000
$listening = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue

if ($listening) {
    Write-Host "✅ Port $port is listening!" -ForegroundColor Green
    Write-Host "Backend appears to be running" -ForegroundColor Green
} else {
    Write-Host "❌ Port $port is NOT listening" -ForegroundColor Red
    Write-Host "Backend server is NOT running" -ForegroundColor Red
    Write-Host ""
    Write-Host "To start the backend:" -ForegroundColor Yellow
    Write-Host "1. Navigate to: homeandown-backend-master\python_api" -ForegroundColor Yellow
    Write-Host "2. Run: uvicorn server:app --reload --host 0.0.0.0 --port 8000" -ForegroundColor Yellow
}

# Check current IP address
Write-Host ""
Write-Host "Current IP addresses:" -ForegroundColor Cyan
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*"} | ForEach-Object {
    Write-Host "  - $($_.IPAddress)" -ForegroundColor White
}

# Test connection
Write-Host ""
Write-Host "Testing connection to http://192.168.1.120:8000..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://192.168.1.120:8000/docs" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Backend is accessible!" -ForegroundColor Green
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "❌ Cannot connect to backend" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

