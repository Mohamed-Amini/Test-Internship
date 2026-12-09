import { describe, expect, it } from 'vitest';
import {
  defaultLocale,
  isLocale,
  loadLocale,
  localeStorageKey,
  saveLocale,
  toggleLocale,
} from './locale';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key) {
      return map.get(key) ?? null;
    },
    key(index) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key) {
      map.delete(key);
    },
    setItem(key, value) {
      map.set(key, value);
    },
  };
}

describe('locale', () => {
  it('defaults to Russian when storage is empty or invalid', () => {
    expect(defaultLocale).toBe('ru');
    expect(loadLocale(memoryStorage())).toBe('ru');
    expect(loadLocale(memoryStorage({ [localeStorageKey]: 'fr' }))).toBe('ru');
  });

  it('loads and saves valid locales', () => {
    const storage = memoryStorage();
    saveLocale(storage, 'en');
    expect(loadLocale(storage)).toBe('en');
    saveLocale(storage, 'ru');
    expect(loadLocale(storage)).toBe('ru');
  });

  it('toggles between Russian and English', () => {
    expect(toggleLocale('ru')).toBe('en');
    expect(toggleLocale('en')).toBe('ru');
    expect(isLocale('ru')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
  });
});
