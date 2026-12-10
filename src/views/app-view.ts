import { bindInteractions } from '../controllers/bind';
import { filterTasks, statusCounts, summarize, upNext, type TaskFilter } from '../domain/selectors';
import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import { createStore, type Store } from '../lib/store';
import type { TaskStore } from '../state/task-store';
import { el, slot } from '../ui/dom';
import { mountIcons } from '../ui/icons';
import { mountLogos } from '../ui/logo';
import { renderComposerLists, renderFilterBar, renderTaskBody } from './board-view';
import { greeting, listHeading, subtitle } from './copy';
import { captureFocus } from './focus';
import { renderProgress, renderUpNext } from './insights-view';
import { renderNav } from './nav-view';
import { createRing } from './ring';
import { mountToast } from './toast';

export interface AppOptions {
  readonly tasks: TaskStore;
  readonly filter: Store<TaskFilter>;
  readonly locale?: Store<Locale>;
  readonly root?: ParentNode;
  readonly now?: () => Date;
}

function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${String(date.getFullYear())}-${month}-${day}`;
}

function renderStaticCopy(app: HTMLElement, currentLocale: Locale, today: Date): void {
  const dict = messages[currentLocale];
  app.ownerDocument.documentElement.lang = currentLocale;

  const skip = app.querySelector<HTMLElement>('.skip-link');
  if (skip !== null) {
    skip.textContent = dict.skipToTasks;
  }

  const sidebar = app.querySelector<HTMLElement>('.sidebar');
  sidebar?.setAttribute('aria-label', dict.sidebarLabel);

  const nav = app.querySelector<HTMLElement>('.sidebar__nav');
  nav?.setAttribute('aria-label', dict.navLabel);

  const filterBar = app.querySelector<HTMLElement>('.segmented');
  filterBar?.setAttribute('aria-label', dict.filterBarLabel);

  const overview = app.querySelector<HTMLElement>('.insights');
  overview?.setAttribute('aria-label', dict.overviewLabel);

  const listsLabel = app.querySelector<HTMLElement>('#lists-label');
  if (listsLabel !== null) {
    listsLabel.textContent = dict.listsHeading;
  }

  const searchLabel = app.querySelector<HTMLElement>('.search__field .visually-hidden');
  if (searchLabel !== null) {
    searchLabel.textContent = dict.searchLabel;
  }
  const searchInput = app.querySelector<HTMLInputElement>('.search__input');
  if (searchInput !== null) {
    searchInput.placeholder = dict.searchPlaceholder;
  }

  const langToggle = app.querySelector<HTMLElement>('[data-action="toggle-locale"]');
  if (langToggle !== null) {
    langToggle.textContent = dict.toggleLabel;
    langToggle.setAttribute('aria-label', dict.toggleAria);
  }

  const composerInput = app.querySelector<HTMLInputElement>('.composer__input');
  if (composerInput !== null) {
    composerInput.placeholder = dict.composerPlaceholder;
    composerInput.setAttribute('aria-label', dict.composerLabel);
  }
  const composerLegend = app.querySelector<HTMLElement>('.composer__lists legend');
  if (composerLegend !== null) {
    composerLegend.textContent = dict.composerLegend;
  }
  const composerHint = app.querySelector<HTMLElement>('.composer__hint');
  if (composerHint !== null) {
    const [k1, t1, k2, t2] = dict.composerHint;
    composerHint.replaceChildren(el('kbd', {}, k1), t1, el('kbd', {}, k2), t2);
  }
  const cancelBtn = app.querySelector<HTMLElement>('.composer__actions [type="reset"]');
  if (cancelBtn !== null) {
    cancelBtn.textContent = dict.cancel;
  }
  const submitBtn = app.querySelector<HTMLElement>('.composer__actions [type="submit"]');
  if (submitBtn !== null) {
    submitBtn.textContent = dict.addTask;
  }

  const todayTitle = app.querySelector<HTMLElement>('#today-title');
  if (todayTitle !== null) {
    todayTitle.textContent = dict.todayTitle;
  }
  const nextTitle = app.querySelector<HTMLElement>('#next-title');
  if (nextTitle !== null) {
    nextTitle.textContent = dict.upNextTitle;
  }
  const keysTitle = app.querySelector<HTMLElement>('#keys-title');
  if (keysTitle !== null) {
    keysTitle.textContent = dict.shortcutsTitle;
  }
  const shortcutsList = app.querySelector<HTMLElement>('.shortcuts');
  if (shortcutsList !== null) {
    shortcutsList.replaceChildren(
      ...dict.shortcuts.map((item) =>
        el(
          'li',
          { className: 'shortcuts__item' },
          ...item.keys.flatMap((key, index) =>
            index === 0 ? [el('kbd', {}, key)] : [' ', el('kbd', {}, key)],
          ),
          ` ${item.text}`,
        ),
      ),
    );
  }

  const date = slot(app, 'date');
  date.setAttribute('datetime', isoDate(today));
  date.textContent = today.toLocaleDateString(dict.dateLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  slot(app, 'greeting').textContent = greeting(today.getHours(), currentLocale);
}

export function mountApp({
  tasks,
  filter,
  locale = createStore<Locale>(defaultLocale),
  root = document,
  now = () => new Date(),
}: AppOptions): () => void {
  mountLogos(root);
  mountIcons(root);

  const app = slot(root, 'app');
  const slots = {
    navAll: slot(root, 'nav-all'),
    navLists: slot(root, 'nav-lists'),
    composerLists: slot(root, 'composer-lists'),
    subtitle: slot(root, 'subtitle'),
    filterBar: slot(root, 'filter'),
    listTitle: slot(root, 'list-title'),
    listBody: slot(root, 'list-body'),
    progress: slot(root, 'progress'),
    upNext: slot(root, 'up-next'),
  };
  const search = app.querySelector<HTMLInputElement>('.search__input');
  if (search === null) {
    throw new Error('Missing the search input');
  }

  const editing = createStore<string | null>(null);
  const mainRing = createRing();
  const mobileRing = createRing('small');
  slot(root, 'ring-main').append(mainRing.element);
  slot(root, 'ring-mobile').append(mobileRing.element);

  let renderedLocale: Locale | null = null;
  let renderedDay = '';
  let renderedHour = -1;

  const syncClock = (currentLocale: Locale): void => {
    const currentNow = now();
    const day = isoDate(currentNow);
    const hour = currentNow.getHours();
    if (currentLocale !== renderedLocale || day !== renderedDay || hour !== renderedHour) {
      renderedDay = day;
      renderedHour = hour;
      const date = slot(app, 'date');
      date.setAttribute('datetime', day);
      date.textContent = currentNow.toLocaleDateString(messages[currentLocale].dateLocale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
      slot(app, 'greeting').textContent = greeting(hour, currentLocale);
    }
  };

  const render = (): void => {
    const restoreFocus = captureFocus(app);
    const currentLocale = locale.get();
    syncClock(currentLocale);
    if (currentLocale !== renderedLocale) {
      renderedLocale = currentLocale;
      renderStaticCopy(app, currentLocale, now());
      renderComposerLists(slots.composerLists, currentLocale);
    }

    const { tasks: all } = tasks.store.get();
    const current = filter.get();
    const summary = summarize(all);
    const visible = filterTasks(all, current);

    renderNav({ all: slots.navAll, lists: slots.navLists }, all, summary, current, currentLocale);
    slots.subtitle.textContent = subtitle(summary, currentLocale);
    renderProgress(slots.progress, summary, currentLocale);
    mainRing.update(summary.percent, currentLocale);
    mobileRing.update(summary.percent, currentLocale);
    renderFilterBar(
      slots.filterBar,
      statusCounts(all, current.category),
      current.status,
      currentLocale,
    );
    slots.listTitle.textContent = listHeading(current, visible.length, currentLocale);
    renderTaskBody(slots.listBody, visible, current, all.length, editing.get(), currentLocale);
    renderUpNext(slots.upNext, upNext(all), all.length, currentLocale);
    if (search.value !== current.query) {
      search.value = current.query;
    }
    restoreFocus();
  };

  const subscriptions = [
    tasks.store.subscribe(render),
    filter.subscribe(render),
    editing.subscribe(render),
    locale.subscribe(render),
  ];
  render();

  const abort = new AbortController();
  bindInteractions({ app, tasks, filter, editing, locale, signal: abort.signal });
  const unmountToast = mountToast({ container: slot(root, 'toast'), tasks, locale });
  app.ownerDocument.addEventListener(
    'visibilitychange',
    () => {
      if (app.ownerDocument.visibilityState === 'visible') {
        syncClock(locale.get());
      }
    },
    { signal: abort.signal },
  );
  const clockTimer = setInterval(() => {
    syncClock(locale.get());
  }, 60_000);

  return () => {
    abort.abort();
    clearInterval(clockTimer);
    unmountToast();
    subscriptions.forEach((unsubscribe) => {
      unsubscribe();
    });
  };
}
