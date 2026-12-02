@echo off
title SnoozyVisuals — site server
cd /d "%~dp0"
echo.
echo  Запускаю SnoozyVisuals...
echo  Сайт откроется в браузере через 2 секунды.
echo  Это окно должно оставаться открытым, пока ты пользуешься сайтом.
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3000"
node server.js
pause
