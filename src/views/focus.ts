import { findByData, findTaskRow } from '../ui/dom';

type Finder = (app: HTMLElement) => HTMLElement | null;

const taskParts = ['task__check', 'task__title', 'task__edit', 'task__delete'];

function finderFor(element: Element): Finder | null {
  const id = element.closest<HTMLElement>('.task')?.dataset.id;
  if (id !== undefined) {
    const part = taskParts.find((name) => element.classList.contains(name));
    return part === undefined
      ? null
      : (app) => findTaskRow(app, id)?.querySelector<HTMLElement>(`.${part}`) ?? null;
  }

  const list = element.closest<HTMLElement>('[data-list]')?.dataset.list;
  if (list !== undefined) {
    return (app) => findByData(app, '[data-list]', 'data-list', list);
  }

  const status = element.closest<HTMLElement>('[data-status]')?.dataset.status;
  if (status !== undefined) {
    return (app) => findByData(app, '[data-status]', 'data-status', status);
  }

  if (element.closest('[data-action="toggle-locale"]') !== null) {
    return (app) => app.querySelector<HTMLElement>('[data-action="toggle-locale"]');
  }

  return element.closest('[data-action="complete-next"]') === null
    ? null
    : (app) => app.querySelector<HTMLElement>('[data-action="complete-next"]');
}

export function captureFocus(app: HTMLElement): () => void {
  const active = app.ownerDocument.activeElement;
  const find = active !== null && app.contains(active) ? finderFor(active) : null;

  return () => {
    const target = find?.(app);
    if (target !== undefined && target !== null && target !== app.ownerDocument.activeElement) {
      target.focus();
    }
  };
}
