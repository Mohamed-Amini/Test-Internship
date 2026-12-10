import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/playfair-display/wght.css';
import './styles/main.scss';
import { defaultFilter } from './domain/selectors';
import { loadLocale, localeStorageKey, saveLocale } from './i18n/locale';
import { createStore } from './lib/store';
import { createTaskStore } from './state/task-store';
import { storageKey } from './storage/task-storage';
import { mountApp } from './views/app-view';

const tasks = createTaskStore({ storage: localStorage });
const locale = createStore(loadLocale(localStorage));
locale.subscribe((next) => {
  saveLocale(localStorage, next);
});

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    tasks.syncFromStorage();
  }
  if (event.key === localeStorageKey || event.key === null) {
    locale.set(loadLocale(localStorage));
  }
});

mountApp({
  tasks,
  filter: createStore(defaultFilter),
  locale,
});
