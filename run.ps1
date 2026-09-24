# SmartLearn Startup Script
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Starting SmartLearn Platform (FastAPI + React SaaS)    " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# Check if database exists; if not, seed it
if (-not (Test-Path "backend\smartlearn.db")) {
    Write-Host "[INFO] Seeding initial database with sample courses, resources, and IoT telemetry..." -ForegroundColor Yellow
    Set-Location backend
    python seed_data.py
    Set-Location ..
}

# Check if frontend is built
if (-not (Test-Path "frontend\dist\index.html")) {
    Write-Host "[INFO] Building frontend production bundle..." -ForegroundColor Yellow
    Set-Location frontend
    npm run build
    Set-Location ..
}

Write-Host "`n[SUCCESS] Starting SmartLearn Unified Server on http://localhost:8000" -ForegroundColor Green
Write-Host "Interactive Swagger API Docs available at http://localhost:8000/docs" -ForegroundColor Gray
Write-Host "Demo Accounts:" -ForegroundColor White
Write-Host "  - Student: student@smartlearn.edu / password123" -ForegroundColor White
Write-Host "  - Teacher: teacher@smartlearn.edu / password123" -ForegroundColor White
Write-Host "  - Admin:   admin@smartlearn.edu   / password123`n" -ForegroundColor White

Set-Location backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
