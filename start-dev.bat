@echo off
echo Starting BoltBoard Development Environment...
echo.

echo Starting MongoDB Backend Server...
start "Backend Server" cmd /k "npm run server"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Frontend Development Server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo Both servers are starting up...
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul
