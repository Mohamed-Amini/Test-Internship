import { parseTitle } from '../domain/task';
import { messages } from '../i18n/messages';
import { findTaskRow, slot } from '../ui/dom';
import { closestOf, type Context } from './context';

export function bindTasks({ app, tasks, editing, locale, signal }: Context): void {
  const errorSlot = slot(app, 'composer-error');
  const focusTitle = (id: string): void => {
    findTaskRow(app, id)?.querySelector<HTMLElement>('.task__title')?.focus();
  };

  const finishEdit = (input: HTMLInputElement, save: boolean, refocus: boolean): void => {
    const id = input.closest<HTMLElement>('.task')?.dataset.id;
    if (id === undefined || editing.get() !== id) {
      return;
    }

    editing.set(null);

    const current = tasks.store.get().tasks.find((task) => task.id === id);
    const parsed = parseTitle(input.value);
    if (save && !parsed.ok) {
      errorSlot.textContent = messages[locale.get()].composerErrors[parsed.error];
    } else if (save && current !== undefined && parsed.ok && parsed.title !== current.title) {
      errorSlot.textContent = '';
      tasks.rename(id, parsed.title);
    } else {
      errorSlot.textContent = '';
    }
    if (refocus) {
      focusTitle(id);
    }
  };

  const removeRow = (row: HTMLElement, id: string): void => {
    const index = [...app.querySelectorAll('.task')].indexOf(row);
    tasks.remove(id);

    const remaining = [...app.querySelectorAll<HTMLElement>('.task')];
    const next = remaining[index] ?? remaining[index - 1];
    if (next === undefined) {
      app.querySelector<HTMLElement>('[data-action="undo"]')?.focus();
    } else {
      next.querySelector<HTMLElement>('.task__check')?.focus();
    }
  };

  app.addEventListener(
    'click',
    (event) => {
      const button = closestOf(event, '[data-action]');
      if (button === null) {
        return;
      }
      const row = closestOf(event, '.task');
      const id = row?.dataset.id;

      switch (button.dataset.action) {
        case 'edit':
          if (id !== undefined) {
            editing.set(id);
            const input = app.querySelector<HTMLInputElement>('.task__edit');
            input?.focus();
            input?.select();
          }
          break;
        case 'delete':
          if (row !== null && id !== undefined) {
            removeRow(row, id);
          }
          break;
        case 'complete-next':
          if (button.dataset.id !== undefined) {
            tasks.toggle(button.dataset.id);
          }
          break;
        default:
          break;
      }
    },
    { signal },
  );

  app.addEventListener(
    'change',
    (event) => {
      const id = closestOf(event, '.task')?.dataset.id;
      if (
        id !== undefined &&
        event.target instanceof HTMLElement &&
        event.target.matches('.task__check')
      ) {
        tasks.toggle(id);
      }
    },
    { signal },
  );

  app.addEventListener(
    'keydown',
    (event) => {
      if (!(event.target instanceof HTMLInputElement) || !event.target.matches('.task__edit')) {
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        finishEdit(event.target, true, true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        finishEdit(event.target, false, true);
      }
    },
    { signal },
  );

  app.addEventListener(
    'focusout',
    (event) => {
      if (event.target instanceof HTMLInputElement && event.target.matches('.task__edit')) {
        finishEdit(event.target, true, false);
      }
    },
    { signal },
  );
}
