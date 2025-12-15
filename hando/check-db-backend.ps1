# Check Database and Backend Configuration
Write-Host "=== Database & Backend Configuration Check ===" -ForegroundColor Cyan
Write-Host ""

# Check Supabase Configuration
Write-Host "1. Supabase Database Configuration:" -ForegroundColor Yellow
$supabaseClient = "homeandown-backend-master\python_api\app\db\supabase_client.py"
if (Test-Path $supabaseClient) {
    $content = Get-Content $supabaseClient -Raw
    if ($content -match "SUPABASE_URL = `"([^`"]+)`"") {
        $url = $matches[1]
        Write-Host "   ✅ Supabase URL: $url" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Supabase URL not found" -ForegroundColor Red
    }
    
    if ($content -match "SUPABASE_KEY = `"([^`"]+)`"") {
        $key = $matches[1]
        $keyPreview = $key.Substring(0, [Math]::Min(50, $key.Length)) + "..."
        Write-Host "   ✅ Supabase Key: $keyPreview" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Supabase Key not found" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ Supabase client file not found" -ForegroundColor Red
}

Write-Host ""

# Check API Key Configuration
Write-Host "2. API Key Configuration:" -ForegroundColor Yellow
$configFile = "homeandown-backend-master\python_api\app\core\config.py"
if (Test-Path $configFile) {
    $content = Get-Content $configFile -Raw
    if ($content -match "PYTHON_API_KEY.*=.*os\.getenv\(`"PYTHON_API_KEY`", `"([^`"]*)`"\)") {
        $apiKey = $matches[1]
        if ($apiKey) {
            Write-Host "   ✅ API Key configured (from env or default)" -ForegroundColor Green
        } else {
            Write-Host "   ⚠️  API Key not set (will skip API key check in dev mode)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   ⚠️  API Key configuration not found" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ Config file not found" -ForegroundColor Red
}

Write-Host ""

# Check Property Creation Endpoint
Write-Host "3. Property Creation Endpoint:" -ForegroundColor Yellow
$propertiesRoute = "homeandown-backend-master\python_api\app\routes\properties.py"
if (Test-Path $propertiesRoute) {
    $content = Get-Content $propertiesRoute -Raw
    if ($content -match "@router\.post\(`"`"\)|@router\.post\(`"/`"\)") {
        Write-Host "   ✅ POST /api/properties endpoint exists" -ForegroundColor Green
    }
    
    if ($content -match "await db\.insert\(`"properties`"") {
        Write-Host "   ✅ Property storage to database configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Property storage not found" -ForegroundColor Red
    }
    
    # Check if endpoint requires API key
    $lines = Get-Content $propertiesRoute
    $postIndex = -1
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match "@router\.post") {
            $postIndex = $i
            break
        }
    }
    
    if ($postIndex -ge 0) {
        $nextLines = $lines[$postIndex..($postIndex + 5)] -join " "
        if ($nextLines -match "require_api_key|require_admin") {
            Write-Host "   ⚠️  Endpoint requires API key or admin auth" -ForegroundColor Yellow
        } else {
            Write-Host "   ✅ Endpoint is open (no API key required)" -ForegroundColor Green
        }
    }
} else {
    Write-Host "   ❌ Properties route file not found" -ForegroundColor Red
}

Write-Host ""

# Check if backend is running
Write-Host "4. Backend Server Status:" -ForegroundColor Yellow
$port = 8000
$listening = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($listening) {
    Write-Host "   ✅ Backend is running on port $port" -ForegroundColor Green
    
    # Test property endpoint
    try {
        Write-Host "   Testing /api/properties endpoint..." -ForegroundColor Cyan
        $response = Invoke-WebRequest -Uri "http://localhost:8000/api/properties" -Method GET -TimeoutSec 5 -ErrorAction Stop
        Write-Host "   ✅ Property endpoint is accessible (Status: $($response.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "   ⚠️  Could not test property endpoint: $($_.Exception.Message)" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ Backend is NOT running" -ForegroundColor Red
    Write-Host "   Start backend with: cd homeandown-backend-master\python_api && uvicorn server:app --reload --host 0.0.0.0 --port 8000" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "1. Database credentials are hardcoded in supabase_client.py" -ForegroundColor White
Write-Host "2. Property creation endpoint: POST /api/properties" -ForegroundColor White
Write-Host "3. Properties are stored via db.insert('properties', property_data)" -ForegroundColor White
Write-Host "4. Check backend logs when creating property to see if it's saved" -ForegroundColor White

