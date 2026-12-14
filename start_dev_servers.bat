@echo off
setlocal enableextensions
cd /d "%~dp0"

echo ============================================
echo   SailSheets Web - Dev Server Launcher
echo ============================================
echo.

:: 1. Check Node.js and npm
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed or not in PATH.
    pause
    exit /b 1
)

for /f "delims=" %%v in ('node -v') do echo [OK] Node.js %%v
for /f "delims=" %%v in ('npm -v') do echo [OK] npm %%v
echo.

:: 2. Check environment files
if not exist "server\.env" (
    if exist "server\.env.example" (
        echo [WARN] server\.env not found. Creating from server\.env.example...
        copy "server\.env.example" "server\.env" >nul
        echo [ACTION] Update server\.env with your MONGODB_URI and JWT_SECRET!
    ) else (
        echo [ERROR] server\.env is missing.
        pause
        exit /b 1
    )
) else (
    echo [OK] server\.env found
)

if not exist "client\.env" (
    if exist "client\.env.example" (
        echo [WARN] client\.env not found. Creating from client\.env.example...
        copy "client\.env.example" "client\.env" >nul
    )
) else (
    echo [OK] client\.env found
)
echo.

:: 3. Check and install dependencies if missing
if not exist "server\node_modules" (
    echo [INFO] Installing server dependencies...
    pushd server
    call npm install
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to install server dependencies.
        pause
        exit /b 1
    )
    popd
) else (
    echo [OK] server\node_modules found
)

if not exist "client\node_modules" (
    echo [INFO] Installing client dependencies...
    pushd client
    call npm install
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to install client dependencies.
        pause
        exit /b 1
    )
    popd
) else (
    echo [OK] client\node_modules found
)
echo.

:: 4. Launch backend and frontend dev servers in separate windows
echo [INFO] Starting SailSheets Backend (port 5000)...
start "SailSheets Server (5000)" cmd /k "cd /d "%~dp0server" && npm run dev"

echo [INFO] Starting SailSheets Frontend (port 5173)...
start "SailSheets Client (5173)" cmd /k "cd /d "%~dp0client" && npm run dev"

echo.
echo ============================================
echo   Both dev servers are starting!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000/api/health
echo ============================================
echo.
pause
