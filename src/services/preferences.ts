import type { UserPreferences } from '../types';

const KEY = 'fasaldoc.prefs.v1';

export const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  location: 'multan',
  audioEnabled: false,
  textSize: 'normal',
  onboarded: false,
};

export function loadPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      language: parsed.language === 'ur' ? 'ur' : 'en',
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(p: UserPreferences): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage full or disabled: preferences stay for this session only */
  }
}
