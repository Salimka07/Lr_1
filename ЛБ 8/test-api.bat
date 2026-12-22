@echo off
echo Checking local Food Construct API...
curl.exe -sS -i "http://127.0.0.1:8000/health"
echo.
echo Checking dishes endpoint...
curl.exe -sS -i "http://127.0.0.1:8000/labs/api/dishes"
echo.
pause
