@echo off
setlocal

echo =========================================================
echo       Starting MediVault Full-Stack Application
echo =========================================================

cd /d "%~dp0"

echo [1/3] Checking MySQL Service...
sc query MySQL80 | find "RUNNING" >nul
if %errorlevel% neq 0 (
    echo [INFO] Attempting to start MySQL80 service...
    net start MySQL80 2>nul
    if %errorlevel% neq 0 (
        echo [NOTE] If MySQL80 is stopped, please start it in Windows Services
        echo        or MySQL Workbench so the backend can connect to MySQL.
    )
)

echo [2/3] Compiling Java Backend Server...
javac -encoding UTF-8 -cp "backend\lib\*;backend\src" -d "backend\bin" ^
    backend\src\com\medivault\model\*.java ^
    backend\src\com\medivault\util\*.java ^
    backend\src\com\medivault\dao\*.java ^
    backend\src\com\medivault\*.java

if %errorlevel% neq 0 (
    echo [ERROR] Compilation failed!
    pause
    exit /b %errorlevel%
)

echo [3/3] Launching Java Backend Server on http://localhost:8080 ...
start "" "http://localhost:8080"
java -cp "backend\bin;backend\lib\*" com.medivault.MediVaultServer

pause
