@echo off
cd /d "%~dp0"
set "PATH=%LOCALAPPDATA%\Git\cmd;%PATH%"
echo ===================================================
echo   Pushing StudyRoom Pro to GitHub (afiq16/studyroom)
echo ===================================================
git push -u origin main
echo.
pause
