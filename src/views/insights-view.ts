import { categoryLabels } from '../domain/category';
import type { Summary } from '../domain/selectors';
import type { Task } from '../domain/task';
import { classNames, el, iconNode } from '../ui/dom';
import { progressHeadline, progressNote } from './copy';

export function renderProgress(container: HTMLElement, summary: Summary): void {
  container.replaceChildren(
    progressHeadline(summary),
    el('span', { className: 'progress__note' }, progressNote(summary)),
  );
}

export function renderUpNext(container: HTMLElement, task: Task | null, totalTasks: number): void {
  if (task === null) {
    container.replaceChildren(
      el(
        'p',
        { className: 'next__empty' },
        totalTasks === 0 ? 'Nothing planned yet.' : 'Nothing left. Enjoy the day.',
      ),
    );
    return;
  }

  container.replaceChildren(
    el('p', { className: 'next__title' }, task.title),
    el(
      'p',
      { className: classNames('next__meta', `category--${task.category}`) },
      el('span', { className: 'dot' }),
      categoryLabels[task.category],
    ),
    el(
      'button',
      {
        className: 'button button--primary',
        attrs: {
          type: 'button',
          'aria-label': `Mark done: ${task.title}`,
          'data-action': 'complete-next',
          'data-id': task.id,
        },
      },
      iconNode('check'),
      'Mark done',
    ),
  );
}
