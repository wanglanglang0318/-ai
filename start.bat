@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo [错误] 未找到 dist 目录，请先运行: npm run build
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo 正在安装依赖...
  call npm install --production
  if errorlevel 1 (
    echo [错误] 依赖安装失败
    pause
    exit /b 1
  )
)

if not exist ".env" (
  echo [提示] 未找到 .env，请复制 .env.example 并配置 API Key
  if exist ".env.example" copy /Y ".env.example" ".env" >nul
)

echo.
echo 启动带货文案生成器...
echo 浏览器访问: http://localhost:8080
echo 按 Ctrl+C 停止服务
echo.

node server/index.js
pause
