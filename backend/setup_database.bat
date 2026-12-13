@echo off
setlocal

echo =========================================================
echo    MediVault Dedicated Database Setup (medivault_web)
echo =========================================================

cd /d "%~dp0"

set "MYSQL_PATH=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
if not exist "%MYSQL_PATH%" (
    set "MYSQL_PATH=mysql"
)

echo Initializing database 'medivault_web' from sql\schema.sql...
echo Note: This does NOT affect your existing 'medivault' desktop database.
echo.

"%MYSQL_PATH%" -u root -pUnnikkuttan#369 < sql\schema.sql

if %errorlevel% equ 0 (
    echo.
    echo [SUCCESS] Database 'medivault_web' successfully created and seeded!
) else (
    echo.
    echo [NOTE] If password prompt or error occurred, enter your MySQL root password:
    "%MYSQL_PATH%" -u root -p < sql\schema.sql
)

pause
