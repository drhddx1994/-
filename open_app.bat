@echo off
set "htmlFile=%~dp0\home.html"
if exist "%htmlFile%" (
    start "" "%htmlFile%"
    echo 已尝试打开应用: %htmlFile%
) else (
    echo 错误: 文件不存在 - %htmlFile%
)
pause