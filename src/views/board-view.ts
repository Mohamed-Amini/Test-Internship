import { categories, categoryLabels } from '../domain/category';
import type { StatusCounts, StatusFilter, TaskFilter } from '../domain/selectors';
import { maxTitleLength, type Task } from '../domain/task';
import type { Tasks } from '../domain/tasks';
import { classNames, el, iconNode } from '../ui/dom';
import { emptyState } from './copy';

const statusOptions: readonly { readonly status: StatusFilter; readonly label: string }[] = [
  { status: 'all', label: 'All' },
  { status: 'active', label: 'Active' },
  { status: 'done', label: 'Done' },
];

export function renderFilterBar(
  container: HTMLElement,
  counts: StatusCounts,
  status: StatusFilter,
): void {
  container.replaceChildren(
    ...statusOptions.map((option) =>
      el(
        'button',
        {
          className: classNames(
            'segmented__option',
            option.status === status && 'segmented__option--active',
          ),
          attrs: {
            type: 'button',
            'aria-pressed': String(option.status === status),
            'data-status': option.status,
          },
        },
        el('span', { className: 'segmented__label' }, option.label),
        el('span', { className: 'segmented__count' }, String(counts[option.status])),
      ),
    ),
  );
}

export function renderComposerLists(container: HTMLElement): void {
  container.append(
    ...categories.map((category, index) =>
      el(
        'label',
        { className: `chip category--${category}` },
        el('input', {
          className: 'chip__input',
          attrs: {
            type: 'radio',
            name: 'category',
            value: category,
            ...(index === 0 ? { checked: '' } : {}),
          },
        }),
        el(
          'span',
          { className: 'chip__face' },
          el('span', { className: 'dot' }),
          categoryLabels[category],
        ),
      ),
    ),
  );
}

function taskRow(task: Task, editing: boolean): HTMLLIElement {
  const checkbox = el('input', {
    className: 'task__check',
    attrs: {
      type: 'checkbox',
      'aria-label': task.title,
      ...(task.done ? { checked: '' } : {}),
    },
  });

  const title = editing
    ? el('input', {
        className: 'task__edit',
        attrs: {
          type: 'text',
          value: task.title,
          maxlength: String(maxTitleLength),
          'aria-label': 'Task name',
        },
      })
    : el(
        'button',
        {
          className: 'task__title',
          attrs: {
            type: 'button',
            'aria-label': `Edit task: ${task.title}`,
            'data-action': 'edit',
          },
        },
        task.title,
      );

  return el(
    'li',
    {
      className: classNames(
        'surface surface--row task',
        `category--${task.category}`,
        task.done && 'task--done',
        editing && 'task--editing',
      ),
      attrs: { 'data-id': task.id },
    },
    checkbox,
    el(
      'div',
      { className: 'task__body' },
      title,
      el(
        'p',
        { className: 'task__meta' },
        el('span', { className: 'dot' }),
        categoryLabels[task.category],
      ),
    ),
    el(
      'button',
      {
        className: 'task__delete',
        attrs: {
          type: 'button',
          'aria-label': `Delete task: ${task.title}`,
          'data-action': 'delete',
        },
      },
      iconNode('trash'),
    ),
  );
}

const signatures = new WeakMap<Element, string>();

function signature(task: Task, editing: boolean): string {
  return [task.title, task.category, String(task.done), String(editing)].join('\u0000');
}

function syncChildren(parent: HTMLElement, wanted: readonly HTMLElement[]): void {
  wanted.forEach((node, index) => {
    if (parent.children[index] !== node) {
      parent.insertBefore(node, parent.children[index] ?? null);
    }
  });
  while (parent.children.length > wanted.length) {
    parent.lastElementChild?.remove();
  }
}

function currentList(container: HTMLElement): HTMLElement {
  const existing = container.querySelector<HTMLElement>(':scope > .task-list');
  if (existing !== null) {
    return existing;
  }
  const list = el('ul', { className: 'task-list' });
  container.replaceChildren(list);
  return list;
}

export function renderTaskBody(
  container: HTMLElement,
  visible: Tasks,
  filter: TaskFilter,
  totalTasks: number,
  editingId: string | null,
): void {
  if (visible.length === 0) {
    const empty = emptyState(filter, totalTasks);
    container.replaceChildren(
      el(
        'div',
        { className: 'empty' },
        el('div', { className: 'empty__badge' }, iconNode(empty.icon)),
        el('h3', { className: 'empty__title' }, empty.title),
        el('p', { className: 'empty__text' }, empty.text),
      ),
    );
    return;
  }

  const list = currentList(container);
  const existing = new Map<string, Element>();
  for (const row of list.children) {
    const id = row instanceof HTMLElement ? row.dataset.id : undefined;
    if (id !== undefined) {
      existing.set(id, row);
    }
  }

  const rows = visible.map((task) => {
    const editing = task.id === editingId;
    const wanted = signature(task, editing);
    const current = existing.get(task.id);

    if (current instanceof HTMLElement && signatures.get(current) === wanted) {
      return current;
    }
    const row = taskRow(task, editing);
    signatures.set(row, wanted);
    return row;
  });

  syncChildren(list, rows);
}
