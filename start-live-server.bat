@echo off
title StudyRoom Pro - Live Server
cd /d "%~dp0"
echo ====================================================
echo Starting StudyRoom Pro Live Server on http://localhost:5500 ...
echo ====================================================
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
