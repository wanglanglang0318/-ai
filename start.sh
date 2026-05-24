#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if [ ! -f dist/index.html ]; then
  echo "[错误] 未找到 dist 目录，请先运行: npm run build"
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "正在安装依赖..."
  npm install --production
fi

if [ ! -f .env ]; then
  echo "[提示] 未找到 .env，请复制 .env.example 并配置 API Key"
  [ -f .env.example ] && cp .env.example .env
fi

echo ""
echo "启动带货文案生成器..."
echo "浏览器访问: http://localhost:8080"
echo "按 Ctrl+C 停止服务"
echo ""

node server/index.js
