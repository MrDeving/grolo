@echo off
setlocal
cd /d "%~dp0"

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo This is not a git project folder. Put pull.bat in the project folder.
    pause
    exit /b 1
)

for /f %%i in ('powershell -nologo -command "Get-Date -Format yyyyMMdd-HHmmss"') do set TS=%%i

echo.
echo [1/4] Getting the latest code from GitHub...
git fetch origin
if errorlevel 1 (
    echo Could not reach GitHub. Check your internet and try again.
    pause
    exit /b 1
)

echo.
echo [2/4] Clearing any half-finished merge or rebase...
git rebase --abort >nul 2>&1
git merge --abort >nul 2>&1

echo.
echo [3/4] Saving a backup of your current local work...
git branch backup-%TS% HEAD
git stash push -m "pull-backup-%TS%" >nul 2>&1
echo       Backup branch: backup-%TS%
echo       Unsaved edits, if any, are in the stash named pull-backup-%TS%

echo.
echo [4/4] Updating your local files to match GitHub...
git reset --hard origin/main
if errorlevel 1 (
    echo Update failed. Your backup is safe. Send me the error above.
    pause
    exit /b 1
)

echo.
echo Done. Your local project now matches GitHub:
git log -1 --format="  %%h  %%s"
echo.
echo To get your old local work back if you ever need it:
echo   git checkout backup-%TS%
echo   git stash pop
echo.
pause