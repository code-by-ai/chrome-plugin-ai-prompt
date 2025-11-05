#!/usr/bin/env node
// 验证构建产物的脚本

import { readFileSync, existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, 'dist');

console.log('🔍 检查构建产物...\n');

const requiredFiles = [
  'manifest.json',
  'sidepanel.html',
  'background.js',
  'public-prompts.json',
  'assets/sidepanel-BptS1pUh.js',
  'assets/sidepanel-DtkrI3wH.css'
];

let allOk = true;

// 检查文件是否存在
for (const file of requiredFiles) {
  const path = join(distDir, file);
  if (existsSync(path)) {
    const stats = statSync(path);
    console.log(`✅ ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
  } else {
    console.log(`❌ ${file} - 文件不存在！`);
    allOk = false;
  }
}

console.log('\n📄 检查 manifest.json...');
try {
  const manifest = JSON.parse(readFileSync(join(distDir, 'manifest.json'), 'utf-8'));
  console.log(`✅ manifest_version: ${manifest.manifest_version}`);
  console.log(`✅ side_panel.default_path: ${manifest.side_panel?.default_path}`);
  console.log(`✅ background.service_worker: ${manifest.background?.service_worker}`);
  console.log(`✅ permissions: ${manifest.permissions?.join(', ') || '无'}`);
} catch (err) {
  console.log(`❌ manifest.json 解析失败: ${err.message}`);
  allOk = false;
}

console.log('\n📄 检查 sidepanel.html...');
try {
  const html = readFileSync(join(distDir, 'sidepanel.html'), 'utf-8');
  if (html.includes('crossorigin')) {
    console.log('❌ HTML 中仍有 crossorigin 属性！');
    allOk = false;
  } else {
    console.log('✅ 没有 crossorigin 属性');
  }
  if (html.includes('./assets/')) {
    console.log('✅ 资源路径使用相对路径');
  } else {
    console.log('⚠️  资源路径可能不是相对路径');
  }
  if (html.includes('<div id="root">')) {
    console.log('✅ 包含 root 元素');
  } else {
    console.log('❌ 缺少 root 元素');
    allOk = false;
  }
} catch (err) {
  console.log(`❌ 无法读取 sidepanel.html: ${err.message}`);
  allOk = false;
}

console.log('\n📄 检查 public-prompts.json...');
try {
  const prompts = JSON.parse(readFileSync(join(distDir, 'public-prompts.json'), 'utf-8'));
  if (Array.isArray(prompts)) {
    console.log(`✅ 包含 ${prompts.length} 个公共提示词`);
    prompts.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.title} (${p.role})`);
    });
  } else {
    console.log('❌ public-prompts.json 不是数组格式');
    allOk = false;
  }
} catch (err) {
  console.log(`❌ public-prompts.json 解析失败: ${err.message}`);
  allOk = false;
}

console.log('\n📄 检查 JS bundle...');
try {
  const jsPath = join(distDir, 'assets', 'sidepanel-BptS1pUh.js');
  if (existsSync(jsPath)) {
    const jsContent = readFileSync(jsPath, 'utf-8');
    const stats = statSync(jsPath);
    console.log(`✅ JS 文件大小: ${(stats.size / 1024).toFixed(2)} KB`);
    
    // 检查关键内容
    if (jsContent.includes('React') || jsContent.includes('react')) {
      console.log('✅ 包含 React 相关内容');
    }
    if (jsContent.includes('createRoot') || jsContent.includes('render')) {
      console.log('✅ 包含 React DOM 渲染代码');
    }
    if (jsContent.includes('App')) {
      console.log('✅ 包含 App 组件');
    }
  }
} catch (err) {
  console.log(`❌ 无法检查 JS bundle: ${err.message}`);
  allOk = false;
}

console.log('\n' + '='.repeat(50));
if (allOk) {
  console.log('✅ 所有检查通过！构建产物看起来正常。');
  console.log('\n下一步：');
  console.log('1. 打开 chrome://extensions/');
  console.log('2. 启用"开发者模式"');
  console.log('3. 点击"加载已解压的扩展程序"');
  console.log('4. 选择 dist 目录');
  console.log('5. 点击扩展图标打开侧边栏');
  console.log('6. 在侧边栏右键 → "检查" 查看 Console');
} else {
  console.log('❌ 发现一些问题，请检查上面的错误信息。');
  process.exit(1);
}

