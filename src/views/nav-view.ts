import { categories, categoryLabels, type Category } from '../domain/category';
import { countActiveByCategory, type Summary, type TaskFilter } from '../domain/selectors';
import type { Tasks } from '../domain/tasks';
import { categoryIcons } from '../ui/category-icons';
import { classNames, el, iconNode } from '../ui/dom';

export interface NavSlots {
  readonly all: HTMLElement;
  readonly lists: HTMLElement;
}

interface NavEntry {
  readonly list: Category | 'all';
  readonly label: string;
  readonly count: number;
  readonly active: boolean;
}

function navEntry({ list, label, count, active }: NavEntry): HTMLLIElement {
  const marker =
    list === 'all'
      ? iconNode('list-check', 'icon nav__marker')
      : el('span', { className: 'nav__marker' }, el('span', { className: 'dot' }));
  const tabIcon = iconNode(
    list === 'all' ? 'circle-check-filled' : categoryIcons[list],
    'icon nav__tab-icon',
  );
  const countBadge = el(
    'span',
    { className: classNames('nav__count', count === 0 && 'nav__count--zero') },
    String(count),
    el('span', { className: 'visually-hidden' }, ' active'),
  );

  const button = el(
    'button',
    {
      className: classNames(
        'nav__item',
        active && 'nav__item--active',
        list !== 'all' && `category--${list}`,
      ),
      attrs: { type: 'button', 'aria-pressed': String(active), 'data-list': list },
    },
    marker,
    tabIcon,
    el('span', { className: 'nav__label' }, label),
    countBadge,
  );

  return el('li', { className: 'nav__entry' }, button);
}

export function renderNav(
  slots: NavSlots,
  tasks: Tasks,
  summary: Summary,
  filter: TaskFilter,
): void {
  const counts = countActiveByCategory(tasks);

  slots.all.replaceChildren(
    navEntry({
      list: 'all',
      label: 'All tasks',
      count: summary.active,
      active: filter.category === 'all',
    }),
  );
  slots.lists.replaceChildren(
    ...categories.map((category) =>
      navEntry({
        list: category,
        label: categoryLabels[category],
        count: counts[category],
        active: filter.category === category,
      }),
    ),
  );
}
