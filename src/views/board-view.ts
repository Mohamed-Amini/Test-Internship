import { categories, categoryLabels } from '../domain/category';
import type { StatusCounts, StatusFilter, TaskFilter } from '../domain/selectors';
import type { Task } from '../domain/task';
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

function taskRow(task: Task): HTMLLIElement {
  const checkbox = el('input', {
    className: 'task__check',
    attrs: {
      type: 'checkbox',
      'aria-label': task.title,
      'data-id': task.id,
      ...(task.done ? { checked: '' } : {}),
    },
  });

  return el(
    'li',
    {
      className: classNames(
        'surface surface--row task',
        `category--${task.category}`,
        task.done && 'task--done',
      ),
      attrs: { 'data-id': task.id },
    },
    checkbox,
    el(
      'div',
      { className: 'task__body' },
      el(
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
      ),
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

export function renderTaskBody(
  container: HTMLElement,
  visible: Tasks,
  filter: TaskFilter,
  totalTasks: number,
): void {
  if (visible.length > 0) {
    container.replaceChildren(el('ul', { className: 'task-list' }, ...visible.map(taskRow)));
    return;
  }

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
}
