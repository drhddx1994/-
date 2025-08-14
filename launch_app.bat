@echo off
set "htmlFile=g:\随机生成\home.html"
if exist "%htmlFile%" (
    start "" "%htmlFile%"
    echo Application launched successfully.
    echo File path: %htmlFile%
) else (
    echo Error: File not found - %htmlFile%
)
pause