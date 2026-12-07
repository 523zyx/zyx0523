@echo off
REM 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
REM 说明：一键启动后端服务，启动后访问 http://localhost:9523
title 个人作品展示 - 后端服务（端口 9523）

cd /d "%~dp0backend"
if errorlevel 1 goto :error
if not exist "app.js" goto :error

if not exist "node_modules" (
    echo [1/2] 未检测到依赖，正在使用 cnpm 安装...
    call cnpm i
    if errorlevel 1 (
        echo [1/2] cnpm 安装失败，改用 npm 安装...
        call npm i
    )
)

echo [2/2] 正在启动后端服务：http://localhost:9523
node app.js
echo.
echo 服务已停止。
pause
exit /b 0

:error
echo 启动失败：未能进入 backend 目录，请确认本文件位于项目根目录且 backend/app.js 存在。
pause
exit /b 1
