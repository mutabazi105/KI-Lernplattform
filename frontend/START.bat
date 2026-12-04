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
powershell -NoProfile -Command ^
  "$client=New-Object Net.Sockets.TcpClient; try {$client.Connect('127.0.0.1',5190)} catch {exit 1} finally {$client.Dispose()};" ^
  "try {$server=Invoke-RestMethod 'http://127.0.0.1:5190/__lernwerk_frontend' -TimeoutSec 3; if ($server.root -eq (Get-Location).Path.Replace('\','/')) {exit 0}} catch {}; exit 2"
if errorlevel 2 (
  echo Port 5190 wird von einem anderen oder noch startenden Server verwendet.
  echo Bitte dessen Fenster pruefen oder den Start gleich erneut versuchen.
  pause
  exit /b 1
)
if not errorlevel 1 (
  echo Lernwerk laeuft bereits. Die vorhandene Seite wird geoeffnet.
  start "" "http://127.0.0.1:5190/"
  exit /b 0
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
