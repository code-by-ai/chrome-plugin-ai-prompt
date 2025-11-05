# Chrome 扩展发布指南

## 📦 构建扩展

### 1. 构建生产版本

```bash
pnpm run build
```

构建完成后，所有文件都在 `dist/` 目录中：
- `manifest.json` - 扩展清单
- `sidepanel.html` - 侧边栏页面
- `background.js` - 后台服务
- `public-prompts.json` - 公共提示词数据
- `assets/` - 编译后的 JS 和 CSS 文件

### 2. 验证构建产物

确保 `dist/` 目录包含以下文件：
```
dist/
├── manifest.json
├── sidepanel.html
├── background.js
├── public-prompts.json
└── assets/
    ├── sidepanel-*.js
    └── sidepanel-*.css
```

### 3. 本地测试

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 启用右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `dist` 目录
6. 测试所有功能是否正常

## 📤 打包发布

### 方法 1: 使用命令行打包（推荐）

```bash
# 在项目根目录执行
cd dist
zip -r ../prompt-manager.zip .
cd ..
```

或者使用 PowerShell (Windows):
```powershell
cd dist
Compress-Archive -Path * -DestinationPath ..\prompt-manager.zip
cd ..
```

### 方法 2: 手动打包

1. 进入 `dist` 目录
2. 全选所有文件（包括 `assets` 文件夹）
3. 右键 → 压缩（macOS）或 发送到 → 压缩文件夹（Windows）
4. 命名为 `prompt-panel-extension.zip`

**重要**: 确保压缩的是 `dist` 目录内的**文件**，而不是 `dist` 文件夹本身。

## 🚀 发布到 Chrome Web Store

### 1. 准备发布材料

#### 必需材料：
- ✅ ZIP 压缩包（已准备好）
- ✅ 扩展图标（可选，建议添加）
  - 16x16, 32x32, 48x48, 128x128 像素
  - PNG 格式，透明背景
- ✅ 商店截图（至少 1 张，建议 1-5 张）
  - 1280x800 或 640x400 像素
  - 展示扩展功能
- ✅ 详细描述
- ✅ 简短描述（132 个字符以内）

#### 可选材料：
- 宣传图片（可选）
- 促销图片（可选）
- 小图标（16x16，用于 Chrome 工具栏）

### 2. 创建开发者账号

1. 访问 [Chrome Web Store 开发者控制台](https://chrome.google.com/webstore/devconsole)
2. 使用 Google 账号登录
3. 支付一次性注册费用 $5（一次性，终身有效）
4. 完成开发者注册

### 3. 上传扩展

1. 登录 [Chrome Web Store 开发者控制台](https://chrome.google.com/webstore/devconsole)
2. 点击"新项目"或"添加新项目"
3. 上传 ZIP 文件
4. 填写商店信息：
   - **名称**: Prompt Panel
   - **简短描述**: 侧边提示词面板，支持公共和自定义提示词管理
   - **详细描述**: 
     ```
     Prompt Panel 是一个功能强大的 Chrome 侧边栏扩展，帮助您管理和使用提示词。
     
     主要功能：
     • 公共提示词库：提供预设的常用提示词，可直接复制使用
     • 自定义提示词：创建、编辑、删除您自己的提示词
     • 本地存储：所有自定义提示词保存在本地，保护您的隐私
     • 智能搜索：快速查找您需要的提示词
     • 天蓝色主题：简洁美观的用户界面
     
     使用场景：
     • AI 对话助手提示词管理
     • 快速复制常用提示模板
     • 团队共享提示词规范
     ```
   - **分类**: 生产力工具 或 开发工具
   - **语言**: 中文（简体）
   - **隐私政策**（如果需要）：创建隐私政策页面 URL

5. 上传商店资源：
   - 至少 1 张截图（1280x800 或 640x400）
   - 扩展图标（128x128，可选但推荐）

6. 设置定价和分发：
   - 选择"免费"
   - 选择分发范围（全球或特定国家/地区）

### 4. 提交审核

1. 检查所有必填项是否填写完整
2. 确认扩展功能正常
3. 点击"提交审核"
4. 等待 Google 审核（通常 1-3 个工作日）

### 5. 审核通过后

- 扩展会自动发布到 Chrome Web Store
- 用户可以在商店中搜索并安装
- 您可以在开发者控制台查看下载量和用户反馈

## 📋 发布检查清单

发布前请确认：

- [ ] 构建成功，无错误
- [ ] `dist/` 目录包含所有必需文件
- [ ] 本地测试所有功能正常
- [ ] ZIP 文件大小合理（通常 < 10MB）
- [ ] manifest.json 配置正确
- [ ] 版本号已更新（如有新版本）
- [ ] 商店描述和截图已准备
- [ ] 隐私政策已准备（如需要）

## 🔄 更新扩展

1. 修改代码后，更新 `package.json` 中的版本号
2. 更新 `public/manifest.json` 中的版本号
3. 重新构建：`pnpm run build`
4. 打包新的 ZIP 文件
5. 在开发者控制台选择现有项目
6. 上传新版本 ZIP 文件
7. 填写版本更新说明
8. 提交审核

## 📝 注意事项

1. **版本号**: 每次更新必须递增版本号
2. **审核时间**: 首次发布可能需要 1-3 个工作日
3. **更新审核**: 后续更新通常审核更快（几小时到 1 天）
4. **隐私政策**: 如果扩展收集用户数据，必须提供隐私政策 URL
5. **权限说明**: 确保只申请必要的权限
6. **内容政策**: 确保扩展符合 Chrome Web Store 政策

## 🎨 可选：添加图标

如果需要添加扩展图标，创建以下尺寸的图标文件：

```
public/
└── icons/
    ├── icon16.png  (16x16)
    ├── icon32.png  (32x32)
    ├── icon48.png  (48x48)
    └── icon128.png (128x128)
```

然后在 `manifest.json` 中添加：
```json
{
  "icons": {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "action": {
    "default_icon": {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    },
    "default_title": "打开 Prompt Panel"
  }
}
```

## 📚 相关资源

- [Chrome Web Store 开发者文档](https://developer.chrome.com/docs/webstore/)
- [扩展清单文件格式](https://developer.chrome.com/docs/extensions/mv3/manifest/)
- [Chrome Web Store 政策](https://developer.chrome.com/docs/webstore/program-policies/)

