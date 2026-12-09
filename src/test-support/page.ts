import indexHtml from '../../index.html?raw';
import { defaultFilter, type TaskFilter } from '../domain/selectors';
import { createStore, type Store } from '../lib/store';
import { createTaskStore, type TaskStore } from '../state/task-store';
import { mountApp } from '../views/app-view';

export interface Page {
  readonly tasks: TaskStore;
  readonly filter: Store<TaskFilter>;
  readonly dispose: () => void;
}

export function mountPage(now = new Date(2026, 11, 10, 9, 30)): Page {
  const page = new DOMParser().parseFromString(indexHtml, 'text/html');
  page.querySelectorAll('script').forEach((script) => {
    script.remove();
  });
  document.body.innerHTML = page.body.innerHTML;

  let counter = 0;
  const tasks = createTaskStore({
    storage: localStorage,
    now: () => 1000,
    newId: () => `id-${String((counter += 1))}`,
  });
  const filter = createStore(defaultFilter);
  const dispose = mountApp({ tasks, filter, now: () => now });

  return { tasks, filter, dispose };
}
