@echo off
title Aab-e-Noor Water Billing Server
echo ====================================================
echo   Aab-e-Noor Mineral Water - Python Server
echo ====================================================
echo Starting server on port 3000...
echo.
echo Admin Login Details:
echo Username: yawar
echo Password: yawar123
echo.
echo Opening browser: http://localhost:3000
echo ====================================================
start http://localhost:3000
python server.py 3000
pause
