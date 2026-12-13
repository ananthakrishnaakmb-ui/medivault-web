@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo     MediVault Java Backend Server - Build & Run    
echo ===================================================

cd /d "%~dp0\.."

if not exist "backend\bin" (
    mkdir "backend\bin"
)

echo [1/2] Compiling Java source files...
javac -encoding UTF-8 -cp "backend\lib\*;backend\src" -d "backend\bin" ^
    backend\src\com\medivault\model\*.java ^
    backend\src\com\medivault\util\*.java ^
    backend\src\com\medivault\dao\*.java ^
    backend\src\com\medivault\*.java

if %errorlevel% neq 0 (
    echo [ERROR] Compilation failed! Please check Java errors above.
    pause
    exit /b %errorlevel%
)

echo [2/2] Launching MediVault Java Backend...
echo Server will be available at: http://localhost:8080
echo Database: medivault_web (Dedicated MySQL)
echo.

java -cp "backend\bin;backend\lib\*" com.medivault.MediVaultServer

pause
