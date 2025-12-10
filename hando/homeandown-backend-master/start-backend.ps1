# Start Backend FastAPI Server
Write-Host "Starting Backend API Server on http://0.0.0.0:8000 (accessible from network)" -ForegroundColor Green
cd python_api
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

