import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../styles.css';
import 'antd/dist/reset.css';
import { getLocale, t } from '../i18n';

// 更新页面标题和加载文本
function updatePageContent() {
  const locale = getLocale();
  const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  // 更新 title
  document.title = isDev ? t('page.devTitle', locale) : t('page.title', locale);
  
  // 更新加载文本
  const loadingElement = document.querySelector('#root p');
  if (loadingElement) {
    loadingElement.textContent = t('page.loading', locale);
  }
}

// 初始化页面内容
updatePageContent();

// 添加错误处理
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
});

// 确保 root 元素存在
const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('Root element not found!');
  const locale = getLocale();
  document.body.innerHTML = `<div style="padding: 20px; color: red;">${t('page.rootNotFound', locale)}</div>`;
} else {
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error('Failed to mount React app:', error);
    const locale = getLocale();
    const errorMessage = error instanceof Error ? error.message : String(error);
    rootElement.innerHTML = `<div style="padding: 20px; color: red;">${t('page.mountError', locale)}: ${errorMessage}</div>`;
  }
}


