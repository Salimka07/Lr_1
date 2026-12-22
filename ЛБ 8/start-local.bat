@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
  start "Food Construct API" /D "%~dp0" cmd /k "py server.py"
  goto open_browser
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "Food Construct API" /D "%~dp0" cmd /k "python server.py"
  goto open_browser
)

echo Python was not found.
echo Install Python 3 or open the project in Visual Studio Code and use a local server.
pause
goto :eof

:open_browser
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8000/lunch.html"
echo.
echo Food Construct API emulator is running.
echo Keep the server window open while testing.
endlocal
