@echo off
title Urdu 3D Post Studio
cd /d "%~dp0"

echo ========================================================
echo   URDU 3D POST STUDIO (طرح و سخن)
echo   Ultra-HD 4K Architectural Diorama Poetry Creator
echo ========================================================
echo.
echo Launching Studio in standalone mode...

:: 1. Try launching via Python launcher for 100% untainted 4K export support
where python >nul 2>nul
if %errorlevel% equ 0 (
    python "%~dp0launcher.py"
    exit /b
)

if exist "C:\Users\chkam\AppData\Local\Programs\Python\Python314\python.exe" (
    "C:\Users\chkam\AppData\Local\Programs\Python\Python314\python.exe" "%~dp0launcher.py"
    exit /b
)

:: 2. Fallback to Chrome with allow-file-access flag
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --allow-file-access-from-files --app="file:///%~dp0index.html"
    exit
)

:: 3. Fallback to Edge
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --allow-file-access-from-files --app="file:///%~dp0index.html"
    exit
)

:: 4. Fallback to default browser
start "" "%~dp0index.html"
exit
