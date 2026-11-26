@echo off
cd /d "%~dp0"
echo LERNWERK BASE 1.0
echo Project: %CD%
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js LTS and try again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  call npm ci
  if errorlevel 1 (
    echo Installation failed. See the error above.
    pause
    exit /b 1
  )
)
call npm run dev -- --open
pause
