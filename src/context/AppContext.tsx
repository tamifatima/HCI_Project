// Global app state: preferences, translation, connectivity and toasts.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Language, Localized, UserPreferences } from '../types';
import { loadPrefs, savePrefs } from '../services/preferences';
import { LOCALE_TAG, pick, translate } from '../locales';

export interface Toast {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface AppValue {
  prefs: UserPreferences;
  setPrefs: (patch: Partial<UserPreferences>) => void;
  lang: Language;
  dir: 'ltr' | 'rtl';
  t: (key: string, vars?: Record<string, string | number>) => string;
  l: (value: Localized | undefined) => string;
  formatDate: (iso: string | Date, opts?: Intl.DateTimeFormatOptions) => string;
  online: boolean;
  toast: Toast | null;
  showToast: (message: string, action?: { label: string; onAction: () => void }) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<UserPreferences>(() => loadPrefs());
  const [online, setOnline] = useState(() => navigator.onLine);
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const setPrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefsState((prev) => {
      const next = { ...prev, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);

  const lang = prefs.language;
  const dir = lang === 'ur' ? 'rtl' : 'ltr';

  // Reflect language, direction and text size on <html> so CSS and assistive tech follow.
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dir;
    html.dataset.textSize = prefs.textSize;
    document.title = translate(lang, 'app.name');
  }, [lang, dir, prefs.textSize]);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  const dismissToast = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message: string, action?: { label: string; onAction: () => void }) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message, actionLabel: action?.label, onAction: action?.onAction });
    // Toasts with an action (Undo) stay longer so slower readers can react.
    timer.current = window.setTimeout(() => setToast(null), action ? 7000 : 3500);
  }, []);

  const value = useMemo<AppValue>(() => {
    const t = (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars);
    const formatDate = (iso: string | Date, opts?: Intl.DateTimeFormatOptions) => {
      const d = typeof iso === 'string' ? new Date(iso) : iso;
      if (Number.isNaN(d.getTime())) return '';
      try {
        return new Intl.DateTimeFormat(LOCALE_TAG[lang] + '-u-nu-latn', opts ?? { dateStyle: 'medium', timeStyle: 'short' }).format(d);
      } catch {
        return d.toLocaleString();
      }
    };
    return {
      prefs,
      setPrefs,
      lang,
      dir,
      t,
      l: (v) => pick(v, lang),
      formatDate,
      online,
      toast,
      showToast,
      dismissToast,
    };
  }, [prefs, setPrefs, lang, dir, online, toast, showToast, dismissToast]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
