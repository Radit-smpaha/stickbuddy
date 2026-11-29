@echo off
setlocal
cd /d "%~dp0"
title StickBuddy Setup
echo ==============================================
echo   Setting up StickBuddy (first time: a few min)
echo ==============================================

echo Closing any running StickBuddy...
taskkill /f /im StickBuddy.exe >nul 2>nul
taskkill /f /im "StickBuddy-Setup.exe" >nul 2>nul
timeout /t 2 >nul
if exist dist rmdir /s /q dist

where node >nul 2>nul
if errorlevel 1 (
  echo Installing Node.js, one moment...
  winget install -e --id OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
)
where node >nul 2>nul
if errorlevel 1 (
  echo Could not install Node.js automatically. Install it from https://nodejs.org then run this again.
  pause
  exit /b 1
)

call npm install
if errorlevel 1 goto fail
call npm run dist
if errorlevel 1 goto fail

set "DEST=%LocalAppData%\StickBuddy"
mkdir "%DEST%" 2>nul
copy /y "dist\StickBuddy.exe" "%DEST%\StickBuddy.exe" >nul
if errorlevel 1 goto fail

powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\StickBuddy.lnk');$s.TargetPath='%DEST%\StickBuddy.exe';$s.Save()"
start "" "%DEST%\StickBuddy.exe"
echo.
echo Done! StickBuddy v1.2.1 is running. (Hover the tray icon to check the version.)
echo.
echo Done! StickBuddy is running. A shortcut is on your desktop.
echo (Tray icon menu = turn off / start with Windows / quit)
timeout /t 5 >nul
exit /b 0

:fail
echo.
echo Something went wrong. Check your internet connection and try again.
pause
exit /b 1
