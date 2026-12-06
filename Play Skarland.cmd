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

set "GAME_URL=http://127.0.0.1:5173/"
node -e "const fs = require('node:fs'); const match = fs.readFileSync('index.html', 'utf8').match(/<title>[^<]+<\/title>/); fetch(process.env.GAME_URL, { signal: AbortSignal.timeout(2000) }).then(async response => { process.exitCode = response.ok && match && (await response.text()).includes(match[0]) ? 0 : 1 }).catch(() => { process.exitCode = 1 })"
if not errorlevel 1 (
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\open-game-window.ps1"
    exit /b
)

if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)

start "" /b powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\open-game-window.ps1" -WaitForServer
call npm.cmd run dev -- --port 5173 --strictPort
if errorlevel 1 (
    pause
    exit /b 1
)
