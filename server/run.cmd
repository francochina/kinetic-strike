@echo off
rem Keeps the Kinetic Strike server running: restarts it if it ever stops.
cd /d "%~dp0"
:loop
echo [%date% %time%] starting server>> server.log
node server.js >> server.log 2>&1
timeout /t 5 /nobreak > nul
goto loop
