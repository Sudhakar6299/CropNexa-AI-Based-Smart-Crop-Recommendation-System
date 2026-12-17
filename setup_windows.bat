@echo off
setlocal enabledelayedexpansion
echo === CropNexa Windows Setup ===

where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python not found in PATH. Please install Python 3.10+.
    exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js not found in PATH. Please install Node.js 18+.
    exit /b 1
)

if not exist "backend\.venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    python -m venv backend\.venv
) else (
    echo Python virtual environment already exists.
)

echo Installing backend dependencies...
call backend\.venv\Scripts\pip.exe install -r backend\requirements.txt

echo Installing frontend dependencies...
pushd frontend
call npm install
popd

echo Checking database and ML models...
if exist "backend\data\processed\agri_india.db" (
    echo [OK] Database found: backend\data\processed\agri_india.db
) else (
    echo [WARN] Missing backend\data\processed\agri_india.db - see DATABASE_BACKUP_AND_RESTORE.md
)

if exist "backend\data\models\rf_model.joblib" if exist "backend\data\models\xgb_model.joblib" (
    echo [OK] ML models found in backend\data\models\
) else (
    echo [WARN] Missing ML models in backend\data\models\
)

echo Setup complete. See QUICK_START.md to start backend and frontend.
endlocal
