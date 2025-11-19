import zhCN from './locales/zh-CN';
import enUS from './locales/en-US';

export type Locale = 'zh-CN' | 'en-US';
export type Translations = typeof zhCN;

const translations: Record<Locale, Translations> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

// 检测浏览器语言
function detectBrowserLocale(): Locale {
  const browserLang = navigator.language || (navigator as any).userLanguage || 'en-US';
  
  // 支持的语言列表
  const supportedLocales: Locale[] = ['zh-CN', 'en-US'];
  
  // 精确匹配
  if (supportedLocales.includes(browserLang as Locale)) {
    return browserLang as Locale;
  }
  
  // 语言代码匹配（如 zh-TW -> zh-CN）
  const langCode = browserLang.split('-')[0];
  if (langCode === 'zh') {
    return 'zh-CN';
  }
  
  // 默认返回英文
  return 'en-US';
}

// 获取当前语言
export function getLocale(): Locale {
  const stored = localStorage.getItem('pp_locale') as Locale | null;
  if (stored && (stored === 'zh-CN' || stored === 'en-US')) {
    return stored;
  }
  return detectBrowserLocale();
}

// 设置语言
export function setLocale(locale: Locale) {
  localStorage.setItem('pp_locale', locale);
  // 触发自定义事件，通知组件更新
  window.dispatchEvent(new CustomEvent('localechange', { detail: locale }));
}

// 获取翻译对象
export function getTranslations(locale?: Locale): Translations {
  const currentLocale = locale || getLocale();
  return translations[currentLocale] || translations['en-US'];
}

// 翻译函数（支持嵌套路径，如 'prompts.title'）
export function t(key: string, locale?: Locale): string {
  const translations = getTranslations(locale);
  const keys = key.split('.');
  let value: any = translations;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
  }
  
  return typeof value === 'string' ? value : key;
}


