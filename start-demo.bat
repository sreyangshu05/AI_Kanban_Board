@echo off
echo Starting BoltBoard Demo Mode...
echo.

echo Starting Demo Backend Server...
start "Demo Backend" cmd /k "npm run demo"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Frontend Development Server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo Demo servers are starting up...
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo This is demo mode - no database required!
echo Press any key to exit...
pause > nul
