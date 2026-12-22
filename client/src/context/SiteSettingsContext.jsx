import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

export const DEFAULT_THEME_COLORS = {
  primary: '#102A43',
  secondary: '#183B56',
  gold: '#C6A15B',
  goldLight: '#D9BC82',
  background: '#F7F3EB',
  surface: '#FFFFFF',
  text: '#243447',
  muted: '#718096',
  border: '#E6DFD3',
};

const COLOR_VAR_MAP = {
  primary: '--color-primary',
  secondary: '--color-secondary',
  gold: '--color-gold',
  goldLight: '--color-gold-light',
  background: '--color-background',
  surface: '--color-surface',
  text: '--color-text',
  muted: '--color-muted',
  border: '--color-border',
};

export function applyThemeColors(themeColors) {
  if (typeof document === 'undefined') return;
  const merged = { ...DEFAULT_THEME_COLORS, ...(themeColors || {}) };
  Object.entries(COLOR_VAR_MAP).forEach(([key, cssVar]) => {
    const val = merged[key];
    if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) {
      document.documentElement.style.setProperty(cssVar, val.trim());
    }
  });
}

const DEFAULT_SETTINGS = {
  siteNameEn: 'Sawahel Masr',
  siteNameAr: 'سواحل مصر',
  taglineEn: "Curated Journeys Across Egypt's Coasts & Wonders",
  taglineAr: 'رحلات استثنائية عبر سواحل مصر ومعالمها الخالدة',
  logoUrl: '',
  themeColors: DEFAULT_THEME_COLORS,
  email: 'bookings@sawahelmasr.com',
  phone: '+20 2 2735 0000',
  whatsapp: '+201000000000',
  addressEn: '18 Hassan Sabry Street, Zamalek, Cairo, Egypt',
  addressAr: '١٨ شارع حسن صبري، الزمالك، القاهرة، مصر',
  defaultCurrency: 'USD',
  copyrightEn: '© 2026 Sawahel Masr. All rights reserved.',
  copyrightAr: '© 2026 سواحل مصر. جميع الحقوق محفوظة.',
};

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await api.get('/settings');
      if (data?.settings) {
        const merged = {
          ...DEFAULT_SETTINGS,
          ...data.settings,
          themeColors: {
            ...DEFAULT_THEME_COLORS,
            ...(data.settings.themeColors || {}),
          },
        };
        setSettings(merged);
        applyThemeColors(merged.themeColors);
      }
    } catch {
      applyThemeColors(DEFAULT_THEME_COLORS);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return ctx;
}
