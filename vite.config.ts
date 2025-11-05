import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, join } from 'path';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

// 插件：移除 HTML 中的 crossorigin 属性（Chrome 扩展不需要）
function removeCrossorigin() {
  return {
    name: 'remove-crossorigin',
    closeBundle() {
      const htmlPath = join(__dirname, 'dist', 'sidepanel.html');
      try {
        let html = readFileSync(htmlPath, 'utf-8');
        html = html.replace(/\s+crossorigin/g, '');
        writeFileSync(htmlPath, html, 'utf-8');
        console.log('✓ Removed crossorigin attributes from HTML');
      } catch (err) {
        console.warn('Could not remove crossorigin:', err);
      }
    }
  };
}

// 开发模式：React 单页面应用
// 构建模式：Chrome 扩展（sidepanel.html）
export default defineConfig(({ command, mode }) => {
  const isDev = command === 'serve';
  
  return {
    plugins: [react(), removeCrossorigin()],
    base: isDev ? '/' : './', // 开发模式用绝对路径，构建用相对路径
    build: {
      rollupOptions: {
        input: {
          sidepanel: resolve(__dirname, 'sidepanel.html')
        }
      },
      outDir: 'dist',
      emptyOutDir: true,
      copyPublicDir: true
    },
    publicDir: 'public', // 指定 public 目录
    server: {
      port: 5173,
      strictPort: false,
      open: true // 自动打开浏览器
    }
  };
});


