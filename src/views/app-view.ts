import { bindInteractions } from '../controllers/bind';
import { filterTasks, statusCounts, summarize, upNext, type TaskFilter } from '../domain/selectors';
import { createStore, type Store } from '../lib/store';
import type { TaskStore } from '../state/task-store';
import { slot } from '../ui/dom';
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
  readonly root?: ParentNode;
  readonly now?: () => Date;
}

function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${String(date.getFullYear())}-${month}-${day}`;
}

export function mountApp({
  tasks,
  filter,
  root = document,
  now = () => new Date(),
}: AppOptions): () => void {
  mountLogos(root);
  mountIcons(root);

  const app = slot(root, 'app');
  const slots = {
    navAll: slot(root, 'nav-all'),
    navLists: slot(root, 'nav-lists'),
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
  renderComposerLists(slot(root, 'composer-lists'));

  const today = now();
  const date = slot(root, 'date');
  date.setAttribute('datetime', isoDate(today));
  date.textContent = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  slot(root, 'greeting').textContent = greeting(today.getHours());

  const render = (): void => {
    const restoreFocus = captureFocus(app);
    const { tasks: all } = tasks.store.get();
    const current = filter.get();
    const summary = summarize(all);
    const visible = filterTasks(all, current);

    renderNav({ all: slots.navAll, lists: slots.navLists }, all, summary, current);
    slots.subtitle.textContent = subtitle(summary);
    renderProgress(slots.progress, summary);
    mainRing.update(summary.percent);
    mobileRing.update(summary.percent);
    renderFilterBar(slots.filterBar, statusCounts(all, current.category), current.status);
    slots.listTitle.textContent = listHeading(current, visible.length);
    renderTaskBody(slots.listBody, visible, current, all.length, editing.get());
    renderUpNext(slots.upNext, upNext(all), all.length);
    if (search.value !== current.query) {
      search.value = current.query;
    }
    restoreFocus();
  };

  const subscriptions = [
    tasks.store.subscribe(render),
    filter.subscribe(render),
    editing.subscribe(render),
  ];
  render();

  const abort = new AbortController();
  bindInteractions({ app, tasks, filter, editing, signal: abort.signal });
  const unmountToast = mountToast({ container: slot(root, 'toast'), tasks });

  return () => {
    abort.abort();
    unmountToast();
    subscriptions.forEach((unsubscribe) => {
      unsubscribe();
    });
  };
}
