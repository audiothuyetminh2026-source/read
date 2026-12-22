@echo off
chcp 65001 >nul
cd /d %~dp0
echo Dang khoi dong Zing Me (ban khoi phuc)...
echo Mo trinh duyet vao: http://localhost:5173
start http://localhost:5173
node server.js
pause
