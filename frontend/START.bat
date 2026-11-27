@echo off
setlocal
cd /d "%~dp0"
title Lernwerk - React-Frontend im Hauptprojekt
echo LERNWERK - AKTUELLES FRONTEND
echo Projektordner: %CD%
echo Adresse: http://127.0.0.1:5190/
if not exist "vite.config.js" (
  echo Die Frontend-Konfiguration fehlt. Bitte das Hauptprojekt verwenden.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js LTS mit npm installieren und danach erneut starten.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  call npm ci
  if errorlevel 1 (
    echo Die Installation ist fehlgeschlagen. Bitte die Meldung oben pruefen.
    pause
    exit /b 1
  )
)
call npm run dev -- --host 127.0.0.1 --port 5190 --strictPort --open
if errorlevel 1 echo Start fehlgeschlagen. Bei belegtem Port den vorhandenen Server pruefen.
pause
