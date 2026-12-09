import type { Summary } from '../domain/selectors';
import type { Task } from '../domain/task';
import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import { classNames, el, iconNode } from '../ui/dom';
import { progressHeadline, progressNote } from './copy';

export function renderProgress(
  container: HTMLElement,
  summary: Summary,
  locale: Locale = defaultLocale,
): void {
  container.replaceChildren(
    progressHeadline(summary, locale),
    el('span', { className: 'progress__note' }, progressNote(summary, locale)),
  );
}

export function renderUpNext(
  container: HTMLElement,
  task: Task | null,
  totalTasks: number,
  locale: Locale = defaultLocale,
): void {
  const dict = messages[locale];

  if (task === null) {
    container.replaceChildren(el('p', { className: 'next__empty' }, dict.upNextEmpty(totalTasks)));
    return;
  }

  container.replaceChildren(
    el('p', { className: 'next__title' }, task.title),
    el(
      'p',
      { className: classNames('next__meta', `category--${task.category}`) },
      el('span', { className: 'dot' }),
      dict.categories[task.category],
    ),
    el(
      'button',
      {
        className: 'button button--primary',
        attrs: {
          type: 'button',
          'aria-label': dict.markDoneAria(task.title),
          'data-action': 'complete-next',
          'data-id': task.id,
        },
      },
      iconNode('check'),
      dict.markDone,
    ),
  );
}
