# Get Local IP Address for Wi-Fi Setup
# This script helps you find your machine's IP address for Metro bundler Wi-Fi connection

Write-Host "Finding your local IP address..." -ForegroundColor Cyan
Write-Host ""

# Get network adapters with IPv4 addresses
$adapters = Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
    $_.IPAddress -notlike "127.*" -and 
    $_.IPAddress -notlike "169.254.*" -and
    $_.PrefixOrigin -ne "WellKnown"
} | Sort-Object InterfaceIndex

if (-not $adapters) {
    Write-Host "ERROR: No active network adapters found." -ForegroundColor Red
    exit 1
}

Write-Host "Active network adapters:" -ForegroundColor Yellow
Write-Host ""

$adapterList = @()
foreach ($adapter in $adapters) {
    $interface = Get-NetAdapter -InterfaceIndex $adapter.InterfaceIndex -ErrorAction SilentlyContinue
    $adapterName = if ($interface) { $interface.Name } else { "Unknown" }
    $adapterList += @{
        Name = $adapterName
        IP = $adapter.IPAddress
        Index = $adapter.InterfaceIndex
    }
    Write-Host "  [$($adapterList.Count - 1)] $adapterName" -ForegroundColor Cyan
    Write-Host "      IP Address: $($adapter.IPAddress)" -ForegroundColor Green
    Write-Host ""
}

# If multiple adapters, let user choose
$selectedIP = $null
if ($adapterList.Count -eq 1) {
    $selectedIP = $adapterList[0].IP
    Write-Host "Using IP: $selectedIP" -ForegroundColor Green
} else {
    $choice = Read-Host "Select adapter (0-$($adapterList.Count - 1))"
    if ($choice -match "^\d+$" -and [int]$choice -ge 0 -and [int]$choice -lt $adapterList.Count) {
        $selectedIP = $adapterList[[int]$choice].IP
    } else {
        Write-Host "Invalid selection. Using first adapter." -ForegroundColor Yellow
        $selectedIP = $adapterList[0].IP
    }
}

Write-Host ""
$separator = -join (1..50 | ForEach-Object { "=" })
Write-Host $separator -ForegroundColor Cyan
Write-Host "Your IP Address: $selectedIP" -ForegroundColor Green
Write-Host $separator -ForegroundColor Cyan
Write-Host ""
Write-Host "For Metro bundler Wi-Fi setup:" -ForegroundColor Yellow
Write-Host "  1. Make sure your device and computer are on the same Wi-Fi network" -ForegroundColor White
Write-Host "  2. Open Dev Menu on your device (shake or Ctrl+M)" -ForegroundColor White
Write-Host "  3. Go to Dev Settings → Debug server host & port for device" -ForegroundColor White
Write-Host "  4. Enter: $selectedIP`:8081" -ForegroundColor Green
Write-Host "  5. Go back and select 'Reload JS'" -ForegroundColor White
Write-Host ""

