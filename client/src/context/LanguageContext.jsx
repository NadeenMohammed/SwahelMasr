import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('sm_lang') : null;
    return saved === 'ar' || saved === 'en' ? saved : 'en';
  });

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    localStorage.setItem('sm_lang', lang);
  }, [lang, isAr]);

  const value = useMemo(
    () => ({
      lang,
      isAr,
      setLang,
      toggleLang: () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar')),
      t: (en, ar) => (isAr ? ar || en : en || ar),
      pick: (obj, field) => {
        if (!obj) return '';
        const enVal = obj[`${field}En`];
        const arVal = obj[`${field}Ar`];
        return isAr ? arVal || enVal || '' : enVal || arVal || '';
      },
    }),
    [lang, isAr]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
