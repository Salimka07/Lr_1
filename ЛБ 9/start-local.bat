@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
  start "Food Construct API" /D "%~dp0" cmd /k "py server.py --host 127.0.0.1 --port 8010"
  goto open_browser
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "Food Construct API" /D "%~dp0" cmd /k "python server.py --host 127.0.0.1 --port 8010"
  goto open_browser
)

echo Python 3 was not found.
echo Install Python 3 or use another local HTTP server.
pause
goto :eof

:open_browser
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8010/orders.html"
echo.
echo Food Construct API 1.1 local demo is running.
echo Keep the server window open while testing.
endlocal
