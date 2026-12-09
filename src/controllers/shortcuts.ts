import { requireInput, type Context } from './context';

const nonTextInputs = new Set(['checkbox', 'radio', 'button', 'submit', 'reset']);

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  if (
    target.isContentEditable ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  ) {
    return true;
  }
  return target instanceof HTMLInputElement && !nonTextInputs.has(target.type);
}

export function bindShortcuts({ app, tasks, signal }: Context): void {
  const input = requireInput(app, '.composer__input');

  app.ownerDocument.addEventListener(
    'keydown',
    (event) => {
      if (isTyping(event.target)) {
        return;
      }

      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        input.focus();
        return;
      }

      const undo =
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        (event.code === 'KeyZ' || event.key.toLowerCase() === 'z');
      if (undo && tasks.store.get().undoStack.length > 0) {
        event.preventDefault();
        tasks.undoRemove();
      }
    },
    { signal },
  );
}
