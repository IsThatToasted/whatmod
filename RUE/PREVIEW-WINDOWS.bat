@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel%==0 (
  start "" "http://localhost:8765/"
  py -m http.server 8765
) else (
  where python >nul 2>&1
  if %errorlevel%==0 (
    start "" "http://localhost:8765/"
    python -m http.server 8765
  ) else (
    echo Python was not found. You can open index.html directly in your browser.
    start "" "%~dp0index.html"
    pause
  )
)
