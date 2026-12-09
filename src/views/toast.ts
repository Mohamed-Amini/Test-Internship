import type { RemovedTask } from '../domain/tasks';
import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import type { Store } from '../lib/store';
import type { TaskStore } from '../state/task-store';
import { el } from '../ui/dom';

export interface ToastOptions {
  readonly container: HTMLElement;
  readonly tasks: TaskStore;
  readonly locale?: Store<Locale>;
  readonly delay?: number;
}

const fadeOut = 250;

export function mountToast({ container, tasks, locale, delay = 6000 }: ToastOptions): () => void {
  const abort = new AbortController();
  let shown: RemovedTask | null = null;
  let dismissTimer: ReturnType<typeof setTimeout> | undefined;
  let clearTimer: ReturnType<typeof setTimeout> | undefined;

  const show = (): void => {
    clearTimeout(clearTimer);
    const dict = messages[locale?.get() ?? defaultLocale];
    container.replaceChildren(
      el('span', { className: 'toast__text' }, dict.toastDeleted),
      el(
        'button',
        { className: 'toast__undo', attrs: { type: 'button', 'data-action': 'undo' } },
        dict.toastUndo,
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

  const unsubscribeTasks = tasks.store.subscribe(({ undo }) => {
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

  const unsubscribeLocale = locale?.subscribe(() => {
    if (shown !== null) {
      show();
    }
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
    unsubscribeTasks();
    unsubscribeLocale?.();
    clearTimeout(dismissTimer);
    clearTimeout(clearTimer);
  };
}
