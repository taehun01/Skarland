@echo off
setlocal
cd /d "%~dp0" || exit /b 1

rem Set the initial browser window width and height in pixels.
set "WINDOW_WIDTH=600"
set "WINDOW_HEIGHT=1200"

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo Node.js and npm are required to play Skarland.
    pause
    exit /b 1
)

set "GAME_URL=http://localhost:5173/"
node -e "fetch(process.env.GAME_URL, { signal: AbortSignal.timeout(2000) }).then(async response => { process.exitCode = response.ok && (await response.text()).includes('text-skyrim</title>') ? 0 : 1 }).catch(() => { process.exitCode = 1 })"
if not errorlevel 1 (
    powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0scripts\open-game-window.ps1"
    exit /b
)

if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)

start "" /b powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0scripts\open-game-window.ps1" -WaitForServer
call npm.cmd run dev -- --port 5173 --strictPort
if errorlevel 1 (
    pause
    exit /b 1
)
