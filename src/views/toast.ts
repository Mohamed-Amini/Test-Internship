import type { RemovedTask } from '../domain/tasks';
import type { TaskStore } from '../state/task-store';
import { el } from '../ui/dom';

export interface ToastOptions {
  readonly container: HTMLElement;
  readonly tasks: TaskStore;
  readonly delay?: number;
}

const fadeOut = 250;

export function mountToast({ container, tasks, delay = 6000 }: ToastOptions): () => void {
  const abort = new AbortController();
  let shown: RemovedTask | null = null;
  let dismissTimer: ReturnType<typeof setTimeout> | undefined;
  let clearTimer: ReturnType<typeof setTimeout> | undefined;

  const show = (): void => {
    clearTimeout(clearTimer);
    container.replaceChildren(
      el('span', { className: 'toast__text' }, 'Task deleted'),
      el(
        'button',
        { className: 'toast__undo', attrs: { type: 'button', 'data-action': 'undo' } },
        'Undo',
      ),
    );
    container.classList.add('toast--visible');
  };

  const hide = (): void => {
    container.classList.remove('toast--visible');
    clearTimer = setTimeout(() => {
      container.replaceChildren();
    }, fadeOut);
  };

  const unsubscribe = tasks.store.subscribe(({ undo }) => {
    if (undo === shown) {
      return;
    }
    shown = undo;
    clearTimeout(dismissTimer);

    if (undo === null) {
      hide();
      return;
    }
    show();
    dismissTimer = setTimeout(() => {
      tasks.dismissUndo();
    }, delay);
  });

  container.addEventListener(
    'click',
    (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-action="undo"]') !== null
      ) {
        tasks.undoRemove();
      }
    },
    { signal: abort.signal },
  );

  return () => {
    abort.abort();
    unsubscribe();
    clearTimeout(dismissTimer);
    clearTimeout(clearTimer);
  };
}
