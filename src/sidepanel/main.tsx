import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../styles.css';
import 'antd/dist/reset.css';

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
  document.body.innerHTML = '<div style="padding: 20px; color: red;">错误：找不到根元素</div>';
} else {
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error('Failed to mount React app:', error);
    rootElement.innerHTML = `<div style="padding: 20px; color: red;">错误：${error instanceof Error ? error.message : String(error)}</div>`;
  }
}


