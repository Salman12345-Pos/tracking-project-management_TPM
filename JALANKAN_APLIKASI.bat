@echo off
title ProTrack S-Curve - Project Tracking Management
cd /d "%~dp0"
echo ========================================================
echo   Menjalankan ProTrack S-Curve Web Application...
echo   Buka browser di: http://localhost:5173/
echo ========================================================
start "" "http://localhost:5173/"
call npm.cmd run dev
pause