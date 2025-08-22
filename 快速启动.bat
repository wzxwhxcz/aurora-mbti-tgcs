@echo off
echo ========================================
echo    恋爱模式测试 - 快速启动脚本
echo ========================================
echo.

echo [1] 正在检查 Node.js 环境...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未安装 Node.js，请先安装 Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)
echo [√] Node.js 已安装

echo.
echo [2] 正在安装项目依赖...
echo 这可能需要几分钟时间，请耐心等待...
call npm install --legacy-peer-deps

if %errorlevel% neq 0 (
    echo [错误] 依赖安装失败
    echo 请尝试手动运行: npm install --legacy-peer-deps
    pause
    exit /b 1
)

echo.
echo [3] 正在启动开发服务器...
echo.
echo ========================================
echo    项目即将启动
echo    访问地址: http://localhost:3000
echo    按 Ctrl+C 停止服务器
echo ========================================
echo.

start http://localhost:3000
npm run dev

pause