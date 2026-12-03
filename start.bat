@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Giut Bo Online - TikTok LIVE
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js. Tai ban LTS tai https://nodejs.org roi chay lai file nay.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Dang cai thu vien lan dau, doi mot chut...
  call npm install
)
set PORT=8790
set /p TT=Nhap ten TikTok dang live (khong can @, bo trong = chay demo): 
echo.
if "%TT%"=="" (
  start "" http://localhost:8790/index.html
  node server.mjs --demo
) else (
  start "" http://localhost:8790/index.html
  node server.mjs %TT%
)
pause
