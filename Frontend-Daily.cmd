@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:5237/#daily"
node daily/serve.mjs
if errorlevel 1 pause
