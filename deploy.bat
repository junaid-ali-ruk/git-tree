@echo off
REM Git Tree Deployment Script for Windows

echo.
echo ====================================
echo   Git Tree Deployment Script
echo ====================================
echo.

REM Check if Bun is installed
where bun >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Bun is not installed.
    echo Install it from: https://bun.sh
    pause
    exit /b 1
)

echo [OK] Bun is installed
bun --version
echo.

echo Choose deployment platform:
echo 1^) Railway (Recommended - Easiest^)
echo 2^) Render
echo 3^) Fly.io
echo 4^) Docker
echo 5^) Build only (manual deployment^)
echo.
set /p choice="Enter choice (1-5^): "

if "%choice%"=="1" goto railway
if "%choice%"=="2" goto render
if "%choice%"=="3" goto flyio
if "%choice%"=="4" goto docker
if "%choice%"=="5" goto build
goto invalid

:railway
echo.
echo Deploying to Railway...
echo.

REM Check if railway CLI is installed
where railway >nul 2>nul
if %errorlevel% neq 0 (
    echo Installing Railway CLI...
    call npm install -g @railway/cli
)

echo Logging in to Railway...
call railway login

echo Deploying...
call railway up --detach

echo.
echo ====================================
echo   Deployment complete!
echo ====================================
echo.
echo IMPORTANT: Add GITHUB_TOKEN in Railway dashboard:
echo   1. Go to your project in Railway
echo   2. Click on your environment
echo   3. Add variable: GITHUB_TOKEN=your_token_here
echo.
goto end

:render
echo.
echo ====================================
echo   Render Deployment
echo ====================================
echo.
echo Manual steps required:
echo   1. Go to https://render.com
echo   2. Click 'New +' -^> 'Web Service'
echo   3. Connect your GitHub repository
echo   4. Use these settings:
echo      - Build Command: curl -fsSL https://bun.sh/install ^| bash ^&^& ~/.bun/bin/bun run build
echo      - Start Command: ~/.bun/bin/bun run start
echo   5. Add environment variable: GITHUB_TOKEN=your_token_here
echo.
goto end

:flyio
echo.
echo Deploying to Fly.io...
echo.

REM Check if fly CLI is installed
where fly >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Fly CLI is not installed.
    echo Install it: curl -L https://fly.io/install.sh ^| sh
    pause
    exit /b 1
)

echo Logging in to Fly.io...
call fly auth login

set /p github_token="Enter your GITHUB_TOKEN (or press enter to skip^): "
if not "%github_token%"=="" (
    call fly secrets set GITHUB_TOKEN=%github_token%
)

echo Deploying...
call fly deploy --detach

echo Opening deployment...
call fly open

goto end

:docker
echo.
echo Building Docker image...
echo.

docker build -t git-tree .

echo.
echo ====================================
echo   Docker image built!
echo ====================================
echo.
echo Run with:
echo   docker run -p 3000:3000 -e GITHUB_TOKEN=your_token git-tree
echo.
goto end

:build
echo.
echo Building for production...
echo.

call bun run build

echo.
echo ====================================
echo   Build complete!
echo ====================================
echo   Output: dist/
echo.
echo To run locally:
echo   bun run start
echo.
goto end

:invalid
echo.
echo [ERROR] Invalid choice. Please run the script again.
echo.

:end
pause
