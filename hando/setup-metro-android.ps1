# Setup Metro Bundler Connection for Android Device
# This script automatically finds your Android device and sets up adb reverse

Write-Host "Setting up Metro bundler connection for Android..." -ForegroundColor Cyan
Write-Host ""

# Check if adb is available
$adbCheck = Get-Command adb -ErrorAction SilentlyContinue
if (-not $adbCheck) {
    Write-Host "ERROR: adb not found. Please install Android SDK Platform Tools." -ForegroundColor Red
    Write-Host "Download from: https://developer.android.com/studio/releases/platform-tools" -ForegroundColor Yellow
    exit 1
}

# Get list of connected devices
Write-Host "Checking for connected Android devices..." -ForegroundColor Yellow
$devices = adb devices | Select-Object -Skip 1 | Where-Object { $_ -match "device$" }

if (-not $devices) {
    Write-Host "ERROR: No Android devices found." -ForegroundColor Red
    Write-Host ""
    Write-Host "Please ensure:" -ForegroundColor Yellow
    Write-Host "  1. Your device is connected via USB" -ForegroundColor Yellow
    Write-Host "  2. USB debugging is enabled" -ForegroundColor Yellow
    Write-Host "  3. You've authorized the computer on your device" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Run 'adb devices' to see connected devices." -ForegroundColor Yellow
    exit 1
}

# Parse device names
$deviceList = @()
foreach ($device in $devices) {
    $deviceName = ($device -split "\s+")[0]
    $deviceList += $deviceName
}

# If multiple devices, let user choose
$selectedDevice = $null
if ($deviceList.Count -eq 1) {
    $selectedDevice = $deviceList[0]
    Write-Host "Found device: $selectedDevice" -ForegroundColor Green
} else {
    Write-Host "Multiple devices found:" -ForegroundColor Yellow
    for ($i = 0; $i -lt $deviceList.Count; $i++) {
        Write-Host "  [$i] $($deviceList[$i])" -ForegroundColor Cyan
    }
    $choice = Read-Host "Select device (0-$($deviceList.Count - 1))"
    if ($choice -match "^\d+$" -and [int]$choice -ge 0 -and [int]$choice -lt $deviceList.Count) {
        $selectedDevice = $deviceList[[int]$choice]
    } else {
        Write-Host "Invalid selection. Exiting." -ForegroundColor Red
        exit 1
    }
}

# Set up port forwarding
Write-Host ""
Write-Host "Setting up port forwarding: tcp:8081 -> tcp:8081" -ForegroundColor Yellow
$result = adb -s $selectedDevice reverse tcp:8081 tcp:8081

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "SUCCESS! Metro bundler connection is now set up." -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Make sure Metro bundler is running (npm start)" -ForegroundColor Yellow
    Write-Host "  2. Open Dev Menu on your device (shake or Ctrl+M)" -ForegroundColor Yellow
    Write-Host "  3. Enable 'Fast Refresh'" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Note: You'll need to run this script again if you disconnect/reconnect your device." -ForegroundColor Gray
} else {
    Write-Host ""
    Write-Host "ERROR: Failed to set up port forwarding." -ForegroundColor Red
    Write-Host "Error: $result" -ForegroundColor Red
    exit 1
}

