import { categories, type Category } from '../domain/category';
import { countActiveByCategory, type Summary, type TaskFilter } from '../domain/selectors';
import type { Tasks } from '../domain/tasks';
import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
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
  readonly activeSrSuffix: string;
}

function navEntry({ list, label, count, active, activeSrSuffix }: NavEntry): HTMLLIElement {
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
    el('span', { className: 'visually-hidden' }, activeSrSuffix),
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
  locale: Locale = defaultLocale,
): void {
  const counts = countActiveByCategory(tasks);
  const dict = messages[locale];

  slots.all.replaceChildren(
    navEntry({
      list: 'all',
      label: dict.allTasks,
      count: summary.active,
      active: filter.category === 'all',
      activeSrSuffix: dict.activeSrSuffix(summary.active),
    }),
  );
  slots.lists.replaceChildren(
    ...categories.map((category) =>
      navEntry({
        list: category,
        label: dict.categories[category],
        count: counts[category],
        active: filter.category === category,
        activeSrSuffix: dict.activeSrSuffix(counts[category]),
      }),
    ),
  );
}
