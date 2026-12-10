import { isCategory, type Category } from '../domain/category';
import { matchesQuery } from '../domain/selectors';
import { maxTitleLength, type Task } from '../domain/task';
import { messages } from '../i18n/messages';
import { slot } from '../ui/dom';
import { closestOf, requireInput, type Context } from './context';

export function bindComposer({ app, tasks, filter, locale, signal }: Context): void {
  const input = requireInput(app, '.composer__input');
  const errorSlot = slot(app, 'composer-error');

  if (!input.hasAttribute('maxlength')) {
    input.setAttribute('maxlength', String(maxTitleLength));
  }

  const setError = (message: string): void => {
    errorSlot.textContent = message;
  };

  const selectedCategory = (): Category => {
    const value = app.querySelector<HTMLInputElement>('.chip__input:checked')?.value;
    return isCategory(value) ? value : 'personal';
  };

  const reveal = (task: Task): void => {
    filter.update((current) => {
      const hiddenByQuery = !matchesQuery(task.title, current.query);
      const hiddenByList = current.category !== 'all' && current.category !== task.category;

      if (current.status !== 'done' && !hiddenByQuery && !hiddenByList) {
        return current;
      }
      return {
        status: current.status === 'done' ? 'all' : current.status,
        category: hiddenByList ? 'all' : current.category,
        query: hiddenByQuery ? '' : current.query,
      };
    });
  };

  const close = (): void => {
    input.value = '';
    setError('');
    const fallback = app.querySelector<HTMLElement>('.segmented__option[aria-pressed="true"]');
    if (fallback !== null) {
      fallback.focus();
    } else if (app.ownerDocument.activeElement instanceof HTMLElement) {
      app.ownerDocument.activeElement.blur();
    }
  };

  const submit = (): void => {
    const result = tasks.add(input.value, selectedCategory());
    if (!result.ok) {
      setError(messages[locale.get()].composerErrors[result.error]);
      input.focus();
      return;
    }
    input.value = '';
    setError('');
    reveal(result.task);
    input.focus();
  };

  app.addEventListener(
    'submit',
    (event) => {
      if (closestOf(event, '.composer') !== null) {
        event.preventDefault();
        submit();
      }
    },
    { signal },
  );

  app.addEventListener(
    'mousedown',
    (event) => {
      const keepsFocus =
        event.target instanceof Element &&
        event.target.closest('input[type="text"], button') !== null;
      if (closestOf(event, '.composer') !== null && !keepsFocus) {
        event.preventDefault();
      }
    },
    { signal },
  );

  app.addEventListener(
    'reset',
    (event) => {
      if (closestOf(event, '.composer') !== null) {
        event.preventDefault();
        close();
      }
    },
    { signal },
  );

  app.addEventListener(
    'keydown',
    (event) => {
      if (closestOf(event, '.composer') === null) {
        return;
      }
      if (event.key === 'Escape') {
        close();
      } else if (
        event.key === 'Enter' &&
        event.target instanceof HTMLInputElement &&
        event.target.matches('.chip__input')
      ) {
        event.preventDefault();
        submit();
      }
    },
    { signal },
  );

  app.addEventListener(
    'input',
    (event) => {
      if (event.target === input) {
        setError('');
      }
    },
    { signal },
  );
}
