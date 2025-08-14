@echo off
for %%i in (.) do set "shortPath=%%~si"
start "" "%shortPath%\home.html"
pause