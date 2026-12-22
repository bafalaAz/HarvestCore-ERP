@echo off
setlocal
cd /d "%~dp0..\.."
set PORT=8765
start "" /B pythonw server.py --port %PORT% 2>nul || start "" /B python server.py --port %PORT%
timeout /t 1 /nobreak >nul
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=http://127.0.0.1:%PORT%
) else if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app=http://127.0.0.1:%PORT%
) else (
  start "" http://127.0.0.1:%PORT%
)
