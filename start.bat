@echo off
REM Quick start script for Windows

echo.
echo ========================================
echo Multi-Tenant Task Management System
echo ========================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo Error: Docker is not installed. Please install Docker Desktop.
    pause
    exit /b 1
)

REM Check if docker-compose is available
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo Error: docker-compose is not installed. Please install Docker Desktop.
    pause
    exit /b 1
)

echo Docker is installed
echo.
echo Building and starting services...
echo.

REM Build and start services
docker-compose up --build

echo.
echo All services started!
echo.
echo Access the application:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:5000
echo.
echo Default credentials:
echo   Email:    admin@techcorp.com
echo   Password: password123
echo.

pause
