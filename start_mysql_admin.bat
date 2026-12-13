@echo off
:: =========================================================
::  MediVault - Auto-Elevating MySQL Server Starter & Fixer
:: =========================================================

:: Check for Administrator privileges
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [INFO] Requesting Administrator privileges to start MySQL service...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

echo =========================================================
echo           Starting MySQL80 Service & Enabling Auto-Start
echo =========================================================
echo.

echo [1/2] Setting MySQL80 to start automatically on Windows boot...
sc config MySQL80 start= auto

echo [2/2] Starting MySQL80 service...
net start MySQL80

echo.
echo =========================================================
echo [DONE] MySQL Server is now RUNNING!
echo You can now use MySQL Workbench, or run:
echo   start_fullstack.bat
echo =========================================================
pause
