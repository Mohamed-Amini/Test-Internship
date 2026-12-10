import type { RemovedTask } from '../domain/tasks';
import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import type { Store } from '../lib/store';
import type { TaskStore } from '../state/task-store';
import { el, findTaskRow } from '../ui/dom';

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
  let shownError = false;
  let dismissTimer: ReturnType<typeof setTimeout> | undefined;
  let clearTimer: ReturnType<typeof setTimeout> | undefined;

  const showUndo = (): void => {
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

  const showStorageError = (): void => {
    clearTimeout(clearTimer);
    const dict = messages[locale?.get() ?? defaultLocale];
    container.replaceChildren(el('span', { className: 'toast__text' }, dict.storageError));
    container.classList.add('toast--visible');
  };

  const hide = (): void => {
    const active = container.ownerDocument.activeElement;
    if (active !== null && container.contains(active)) {
      container.parentElement
        ?.querySelector<HTMLElement>('.segmented__option[aria-pressed="true"]')
        ?.focus();
    }
    container.classList.remove('toast--visible');
    clearTimer = setTimeout(() => {
      container.replaceChildren();
    }, fadeOut);
  };

  const unsubscribeTasks = tasks.store.subscribe(({ undo, storageError }) => {
    if (undo === shown && storageError === shownError) {
      return;
    }
    shown = undo;
    shownError = storageError;
    clearTimeout(dismissTimer);

    if (undo !== null) {
      showUndo();
      dismissTimer = setTimeout(() => {
        tasks.dismissUndo();
      }, delay);
      return;
    }
    if (storageError) {
      showStorageError();
      return;
    }
    hide();
  });

  const unsubscribeLocale = locale?.subscribe(() => {
    if (shown !== null) {
      showUndo();
    } else if (shownError) {
      showStorageError();
    }
  });

  container.addEventListener(
    'click',
    (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-action="undo"]') !== null
      ) {
        const restoredId = shown?.task.id;
        tasks.undoRemove();
        if (restoredId !== undefined && container.parentElement !== null) {
          findTaskRow(container.parentElement, restoredId)
            ?.querySelector<HTMLElement>('.task__check')
            ?.focus();
        }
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
