@echo off
setlocal

echo =========================================================
echo              Opening MediVault Web Portal
echo =========================================================
echo.

cd /d "%~dp0"

:: Check if server is running on port 8080
netstat -ano | findstr :8080 >nul
if %errorlevel% equ 0 (
    echo [OK] Java Backend is running on port 8080.
    echo Opening http://localhost:8080 in default browser...
    start "" "http://localhost:8080"
) else (
    echo [INFO] Java Backend is not currently running.
    echo Launching full-stack server (MySQL + Java Backend)...
    start "" cmd /c "%~dp0start_fullstack.bat"
)
