import type { KeyValueStorage } from '../storage/task-storage';

export type Locale = 'ru' | 'en';

export const defaultLocale: Locale = 'ru';
export const localeStorageKey = 'daylist:locale';

export function isLocale(value: unknown): value is Locale {
  return value === 'ru' || value === 'en';
}

export function toggleLocale(locale: Locale): Locale {
  return locale === 'ru' ? 'en' : 'ru';
}

export function loadLocale(storage: KeyValueStorage): Locale {
  try {
    const raw = storage.getItem(localeStorageKey);
    return isLocale(raw) ? raw : defaultLocale;
  } catch {
    return defaultLocale;
  }
}

export function saveLocale(storage: KeyValueStorage, locale: Locale): void {
  try {
    storage.setItem(localeStorageKey, locale);
  } catch {
    return;
  }
}
