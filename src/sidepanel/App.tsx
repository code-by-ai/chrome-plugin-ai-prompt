import React, { useEffect, useMemo, useState, useRef } from 'react';
import { ConfigProvider, App as AntApp, theme, Layout, Tabs, Input, Space, Button, Card, Tag, Empty, Modal, Form } from 'antd';
import { publicPrompts as defaultPublicPrompts } from '../data/public-prompts';

type Prompt = {
  id: string;
  title: string;
  role: string;
  description: string;
  isPublic?: boolean;
};

const LS_KEY = 'pp_custom_prompts';

const { Header, Content } = Layout;

// 默认"我的"提示词
const DEFAULT_CUSTOM_PROMPT: Prompt = {
  id: 'default-translator',
  title: '中英文翻译助手',
  role: 'Translator',
  description: '你作为一个中英文翻译的角色给出提示词，帮助用户翻译文件。',
  isPublic: false
};

function loadCustom(): Prompt[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) {
      // 如果localStorage为空，初始化默认提示词
      const defaultList = [DEFAULT_CUSTOM_PROMPT];
      localStorage.setItem(LS_KEY, JSON.stringify(defaultList));
      return defaultList;
    }
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length === 0) {
      // 如果是空数组，也初始化默认提示词
      const defaultList = [DEFAULT_CUSTOM_PROMPT];
      localStorage.setItem(LS_KEY, JSON.stringify(defaultList));
      return defaultList;
    }
    return arr;
  } catch {
    // 解析失败，初始化默认提示词
    const defaultList = [DEFAULT_CUSTOM_PROMPT];
    localStorage.setItem(LS_KEY, JSON.stringify(defaultList));
    return defaultList;
  }
}

function saveCustom(list: Prompt[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(list));
}

function uid() {
  return 'c-' + Math.random().toString(36).slice(2, 9);
}

// 防抖 Hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

function AppContent() {
  const { message, modal } = AntApp.useApp();
  const [activeKey, setActiveKey] = useState<'public' | 'custom'>('custom'); // 默认显示"我的"
  const [publicPrompts, setPublicPrompts] = useState<Prompt[]>([]);
  const [customPrompts, setCustomPrompts] = useState<Prompt[]>(loadCustom());
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300); // 300ms 防抖
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Prompt | null>(null);
  const [form] = Form.useForm<Pick<Prompt, 'title' | 'role' | 'description'>>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 卡片展开/折叠状态（使用 Set 存储已展开的卡片 ID）
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  
  // 计算 Header 高度（用于内容区域 padding）- 必须在所有条件返回之前
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(100); // 初始值设置得小一些，避免初始间距过大

  useEffect(() => {
    // 直接使用导入的公共提示词数据（同步加载）
    setPublicPrompts(defaultPublicPrompts);
    setLoading(false);
    setError(null);
  }, []);

  useEffect(() => {
    saveCustom(customPrompts);
  }, [customPrompts]);

  // Header 高度更新逻辑 - 立即测量，避免初始间距过大
  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight;
        setHeaderHeight(height);
      }
    };
    // 使用 requestAnimationFrame 确保 DOM 已渲染，然后立即测量
    requestAnimationFrame(() => {
      updateHeight();
      // 再延迟一帧确保完全渲染
      requestAnimationFrame(() => {
        updateHeight();
      });
    });
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [activeKey, loading]); // 当 Tab 切换或 loading 状态变化时重新计算

  // 使用防抖后的搜索词进行筛选
  const list = useMemo(() => {
    const base = activeKey === 'public' ? publicPrompts : customPrompts;
    if (!debouncedQuery.trim()) {
      return base;
    }
    const q = debouncedQuery.trim().toLowerCase();
    const filtered = base.filter(p => {
      const titleMatch = String(p.title || '').toLowerCase().includes(q);
      const roleMatch = String(p.role || '').toLowerCase().includes(q);
      const descMatch = String(p.description || '').toLowerCase().includes(q);
      return titleMatch || roleMatch || descMatch;
    });
    return filtered;
  }, [activeKey, publicPrompts, customPrompts, debouncedQuery]);

  function handleCopy(p: Prompt) {
    const text = p.description;
    navigator.clipboard.writeText(text)
      .then(() => message.success('已复制到剪贴板'))
      .catch(() => message.success('已复制到剪贴板'));
  }

  function openCreate() {
    setEditing(null);
    form.resetFields();
    setEditorOpen(true);
  }

  function openEdit(p: Prompt) {
    setEditing(p);
    form.setFieldsValue({ title: p.title, role: p.role, description: p.description });
    setEditorOpen(true);
  }

  function onDelete(p: Prompt) {
    modal.confirm({
      title: '确认删除？',
      content: '删除后不可恢复。',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        setCustomPrompts(prev => prev.filter(x => x.id !== p.id));
        message.success('已删除');
      }
    });
  }

  function onSave() {
    form.validateFields().then(values => {
      if (editing) {
        setCustomPrompts(prev => prev.map(x => x.id === editing.id ? { ...x, ...values } : x));
        message.success('已保存');
      } else {
        const item: Prompt = { id: uid(), isPublic: false, ...values } as Prompt;
        setCustomPrompts(prev => [item, ...prev]);
        message.success('已创建');
      }
      setEditorOpen(false);
      setEditing(null);
    });
  }

  // 切换卡片展开/折叠状态
  function toggleCardExpand(cardId: string) {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  }

  function renderList(readonly: boolean) {
    if (list.length === 0) {
      return (
        <div className="centered-container" style={{ padding: '60px 16px', textAlign: 'center' }}>
          <Empty description={readonly ? '暂无公共提示词' : '暂无我的提示词，点击右上角"新建提示词"'} />
        </div>
      );
    }
    return (
      <div className="prompt-list">
        {list.map(p => (
            <Card 
              key={p.id} 
              size="small" 
              className="prompt-card"
              styles={{ 
                body: { padding: '12px 14px 10px' },
                header: { padding: '12px 14px 8px', borderBottom: '1px solid var(--border)' }
              }}
              hoverable
              title={
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                  {p.title}
                </div>
              }
              extra={
                <span className="role-tag" style={{ marginRight: 0 }}>{p.role}</span>
              }
            >
              <div 
                className={expandedCards.has(p.id) ? 'prompt-description-expanded' : 'prompt-description-collapsed'}
                style={{ 
                  fontSize: 13, 
                  whiteSpace: 'pre-wrap', 
                  wordBreak: 'break-word',
                  marginBottom: 10,
                  position: 'relative'
                }}
              >
                {p.description}
                {!expandedCards.has(p.id) && (
                  <div 
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '24px',
                      background: 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.95))',
                      pointerEvents: 'none',
                      transition: 'opacity 0.3s ease-in-out'
                    }}
                  />
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                <Button 
                  type="text" 
                  size="small" 
                  onClick={() => toggleCardExpand(p.id)}
                  style={{ 
                    fontSize: 12, 
                    color: 'var(--sky-600)',
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  {expandedCards.has(p.id) ? '收起' : '展开'}
                </Button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button type="text" size="small" onClick={() => handleCopy(p)}>
                    复制
                  </Button>
                  {!readonly && (
                    <>
                      <Button type="text" size="small" onClick={() => openEdit(p)}>
                        编辑
                      </Button>
                      <Button type="text" size="small" danger onClick={() => onDelete(p)}>
                        删除
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
        ))}
      </div>
    );
  }

  if (loading) {
    return (
      <>
        <Header ref={headerRef} className="app-header" style={{ background: 'transparent' }}>
          <div className="header-content"></div>
        </Header>
        <div style={{ paddingTop: `${headerHeight}px`, minHeight: '100vh', background: 'transparent' }}>
          <div className="centered-container" style={{ padding: '60px 16px', textAlign: 'center' }}>
            <p style={{ color: 'var(--muted)' }}>正在加载...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header ref={headerRef} className="app-header" style={{ background: 'transparent' }}>
          <div className="header-content"></div>
        </Header>
        <div style={{ paddingTop: `${headerHeight}px`, minHeight: '100vh', background: 'transparent' }}>
          <div className="centered-container" style={{ padding: '60px 16px', textAlign: 'center' }}>
            <div style={{ color: '#ef4444', marginBottom: 16 }}>错误: {error}</div>
            <Button type="primary" onClick={() => window.location.reload()}>重试</Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header ref={headerRef} className="app-header" style={{ background: 'transparent' }}>
        <div className="header-content">
          <Tabs
            activeKey={activeKey}
            onChange={k => setActiveKey(k as 'public' | 'custom')}
            items={[
              { key: 'custom', label: '我的' },
              { key: 'public', label: '公共' }
            ]}
          />
          
          <div className="search-container">
            <Input.Search 
              allowClear 
              placeholder="搜索标题/角色/描述..." 
              value={query} 
              onChange={e => setQuery(e.target.value)}
              onSearch={value => setQuery(value)}
              enterButton={false}
            />
            {activeKey === 'custom' && (
              <Button type="primary" className="sky-primary" onClick={openCreate}>
                新建提示词
              </Button>
            )}
          </div>
        </div>
      </Header>
      
      <div style={{ 
        paddingTop: `${headerHeight}px`, 
        minHeight: '100vh',
        overflow: 'auto', 
        background: 'transparent' 
      }}>
        {renderList(activeKey === 'public')}
      </div>

      <Modal
        title={editing ? '编辑提示词' : '新建提示词'}
        open={editorOpen}
        onCancel={() => { setEditorOpen(false); setEditing(null); }}
        onOk={onSave}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item label="标题" name="title" rules={[{ required: true, message: '请输入标题' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="角色" name="role" rules={[{ required: true, message: '请输入角色' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="描述" name="description" rules={[{ required: true, message: '请输入描述' }]}>
            <Input.TextArea rows={6} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#38bdf8',
          colorInfo: '#38bdf8',
          borderRadius: 8,
          colorBgContainer: '#ffffff',
        },
        components: {
          Layout: {
            headerBg: 'transparent',
            bodyBg: 'transparent',
          },
          Card: {
            borderRadius: 12,
            paddingLG: 14,
          },
        }
      }}
    >
      <AntApp>
        <AppContent />
      </AntApp>
    </ConfigProvider>
  );
}


