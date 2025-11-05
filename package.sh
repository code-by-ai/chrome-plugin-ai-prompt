#!/bin/bash
# Chrome 扩展打包脚本

echo "📦 开始打包 Chrome 扩展..."

# 1. 构建项目
echo "1. 构建项目..."
pnpm run build

if [ $? -ne 0 ]; then
  echo "❌ 构建失败！"
  exit 1
fi

# 2. 检查 dist 目录
if [ ! -d "dist" ]; then
  echo "❌ dist 目录不存在！"
  exit 1
fi

# 3. 创建打包目录
PACKAGE_NAME="prompt-panel-extension-v$(grep -o '"version": "[^"]*"' public/manifest.json | cut -d'"' -f4)"
PACKAGE_FILE="${PACKAGE_NAME}.zip"

echo "2. 打包文件: ${PACKAGE_FILE}"

# 4. 进入 dist 目录打包
cd dist
zip -r "../${PACKAGE_FILE}" . -x "*.DS_Store" > /dev/null
cd ..

# 5. 检查打包结果
if [ -f "${PACKAGE_FILE}" ]; then
  FILE_SIZE=$(du -h "${PACKAGE_FILE}" | cut -f1)
  echo "✅ 打包成功！"
  echo "📦 文件: ${PACKAGE_FILE}"
  echo "📊 大小: ${FILE_SIZE}"
  echo ""
  echo "📤 下一步："
  echo "1. 访问 https://chrome.google.com/webstore/devconsole"
  echo "2. 上传 ${PACKAGE_FILE}"
else
  echo "❌ 打包失败！"
  exit 1
fi
