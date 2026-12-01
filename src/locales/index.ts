import en, { type Messages } from './en';
import ur from './ur';
import type { Language, Localized } from '../types';

export const messages: Record<Language, Messages> = { en, ur };
export type { Messages };

/** Look up a dotted key ("home.scanTitle") and fill {placeholders}. */
export function translate(lang: Language, key: string, vars?: Record<string, string | number>): string {
  const value = key.split('.').reduce<unknown>((obj, k) => (obj as Record<string, unknown> | undefined)?.[k], messages[lang]);
  let text = typeof value === 'string' ? value : key;
  if (typeof value !== 'string') {
    // Fall back to English rather than showing a raw key, and flag it during development.
    const fallback = key.split('.').reduce<unknown>((obj, k) => (obj as Record<string, unknown> | undefined)?.[k], messages.en);
    if (typeof fallback === 'string') text = fallback;
  }
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}

export function pick(l: Localized | undefined, lang: Language): string {
  if (!l) return '';
  return l[lang] || l.en;
}

/** BCP-47 tags used for dates, speech recognition and speech synthesis. */
export const LOCALE_TAG: Record<Language, string> = { en: 'en-PK', ur: 'ur-PK' };
export const SPEECH_TAG: Record<Language, string> = { en: 'en-US', ur: 'ur-PK' };
