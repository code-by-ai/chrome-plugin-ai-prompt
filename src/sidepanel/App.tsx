import React, { useEffect, useMemo, useState, useRef } from 'react';
import { ConfigProvider, App as AntApp, theme, Layout, Tabs, Input, Button, Card, Empty, Modal, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { getPublicPrompts } from '../data/public-prompts';
import { getLocale, t, type Locale } from '../i18n';

type Prompt = {
  id: string;
  title: string;
  role: string;
  description: string;
  isPublic?: boolean;
};

const LS_KEY = 'pp_custom_prompts';

const { Header } = Layout;

// 获取默认提示词（根据当前语言）
function getDefaultCustomPrompt(locale: Locale): Prompt {
  return {
    id: 'default-translator',
    title: t('defaultPrompt.title', locale),
    role: 'Translator',
    description: t('defaultPrompt.description', locale),
    isPublic: false
  };
}

function loadCustom(locale?: Locale): Prompt[] {
  try {
    const currentLocale = locale || getLocale();
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) {
      // 如果localStorage为空，初始化默认提示词
      const defaultList = [getDefaultCustomPrompt(currentLocale)];
      localStorage.setItem(LS_KEY, JSON.stringify(defaultList));
      return defaultList;
    }
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length === 0) {
      // 如果是空数组，也初始化默认提示词
      const defaultList = [getDefaultCustomPrompt(currentLocale)];
      localStorage.setItem(LS_KEY, JSON.stringify(defaultList));
      return defaultList;
    }
    
    // 检查是否存在默认提示词，如果存在则根据当前语言环境更新
    const defaultPromptIndex = arr.findIndex((p: Prompt) => p.id === 'default-translator');
    if (defaultPromptIndex !== -1) {
      // 更新默认提示词为当前语言版本
      arr[defaultPromptIndex] = getDefaultCustomPrompt(currentLocale);
      localStorage.setItem(LS_KEY, JSON.stringify(arr));
    }
    
    return arr;
  } catch {
    // 解析失败，初始化默认提示词
    const currentLocale = locale || getLocale();
    const defaultList = [getDefaultCustomPrompt(currentLocale)];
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
  const [locale] = useState<Locale>(getLocale());
  const [activeKey, setActiveKey] = useState<'public' | 'custom'>('custom');
  const [publicPrompts, setPublicPrompts] = useState<Prompt[]>([]);
  const [customPrompts, setCustomPrompts] = useState<Prompt[]>(() => loadCustom(locale));
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Prompt | null>(null);
  const [form] = Form.useForm<Pick<Prompt, 'title' | 'role' | 'description'>>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 卡片展开/折叠状态
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  
  // Header 高度
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(100);


  // 更新 HTML lang 属性
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    setPublicPrompts(getPublicPrompts(locale));
    setLoading(false);
    setError(null);
  }, [locale]);

  // 当语言环境变化时，更新自定义提示词列表中的默认提示词
  useEffect(() => {
    setCustomPrompts(prev => {
      const defaultPromptIndex = prev.findIndex(p => p.id === 'default-translator');
      if (defaultPromptIndex !== -1) {
        // 更新默认提示词为当前语言版本
        const updated = [...prev];
        updated[defaultPromptIndex] = getDefaultCustomPrompt(locale);
        return updated;
      }
      return prev;
    });
  }, [locale]);

  useEffect(() => {
    saveCustom(customPrompts);
  }, [customPrompts]);

  // Header 高度更新逻辑
  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight;
        setHeaderHeight(height);
      }
    };
    requestAnimationFrame(() => {
      updateHeight();
      requestAnimationFrame(() => {
        updateHeight();
      });
    });
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [activeKey, loading, locale]);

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
      .then(() => message.success(t('prompts.copySuccess')))
      .catch(() => message.success(t('prompts.copySuccess')));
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
      title: t('prompts.deleteConfirm'),
      content: t('prompts.deleteContent'),
      okText: t('common.delete'),
      okButtonProps: { danger: true },
      cancelText: t('common.cancel'),
      onOk: () => {
        setCustomPrompts(prev => prev.filter(x => x.id !== p.id));
        message.success(t('prompts.deleteSuccess'));
      }
    });
  }

  function onSave() {
    form.validateFields().then(values => {
      if (editing) {
        setCustomPrompts(prev => prev.map(x => x.id === editing.id ? { ...x, ...values } : x));
        message.success(t('prompts.saveSuccess'));
      } else {
        const item: Prompt = { id: uid(), isPublic: false, ...values } as Prompt;
        setCustomPrompts(prev => [item, ...prev]);
        message.success(t('prompts.createSuccess'));
      }
      setEditorOpen(false);
      setEditing(null);
    });
  }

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
          <Empty description={readonly ? t('prompts.noPublicPrompts') : t('prompts.noCustomPrompts')} />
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
                  {expandedCards.has(p.id) ? t('common.collapse') : t('common.expand')}
                </Button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button type="text" size="small" onClick={() => handleCopy(p)}>
                    {t('common.copy')}
                  </Button>
                  {!readonly && (
                    <>
                      <Button type="text" size="small" onClick={() => openEdit(p)}>
                        {t('common.edit')}
                      </Button>
                      <Button type="text" size="small" danger onClick={() => onDelete(p)}>
                        {t('common.delete')}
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
            <p style={{ color: 'var(--muted)' }}>{t('common.loading')}</p>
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
            <div style={{ color: '#ef4444', marginBottom: 16 }}>{t('common.error')}: {error}</div>
            <Button type="primary" onClick={() => window.location.reload()}>{t('common.retry')}</Button>
          </div>
        </div>
      </>
    );
  }

  const antdLocale = locale === 'zh-CN' ? zhCN : enUS;

  return (
    <>
      <Header ref={headerRef} className="app-header" style={{ background: 'transparent' }}>
        <div className="header-content">
          <Tabs
            activeKey={activeKey}
            onChange={k => setActiveKey(k as 'public' | 'custom')}
            items={[
              { key: 'custom', label: t('tabs.custom') },
              { key: 'public', label: t('tabs.public') }
            ]}
          />
          
          <div className="search-container">
            <Input.Search 
              allowClear 
              placeholder={t('prompts.searchPlaceholder')} 
              value={query} 
              onChange={e => setQuery(e.target.value)}
              onSearch={value => setQuery(value)}
              enterButton={false}
            />
            {activeKey === 'custom' && (
              <Button type="primary" className="sky-primary" onClick={openCreate}>
                {t('prompts.newPrompt')}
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
        title={editing ? t('prompts.editPrompt') : t('prompts.createPrompt')}
        open={editorOpen}
        onCancel={() => { setEditorOpen(false); setEditing(null); }}
        onOk={onSave}
        okText={t('common.save')}
        cancelText={t('common.cancel')}
      >
        <Form form={form} layout="vertical">
          <Form.Item label={t('prompts.title')} name="title" rules={[{ required: true, message: t('prompts.titleRequired') }]}>
            <Input />
          </Form.Item>
          <Form.Item label={t('prompts.role')} name="role" rules={[{ required: true, message: t('prompts.roleRequired') }]}>
            <Input />
          </Form.Item>
          <Form.Item label={t('prompts.description')} name="description" rules={[{ required: true, message: t('prompts.descriptionRequired') }]}>
            <Input.TextArea rows={6} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default function App() {
  const [locale] = useState<Locale>(getLocale());
  const antdLocale = locale === 'zh-CN' ? zhCN : enUS;

  return (
    <ConfigProvider
      locale={antdLocale}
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
