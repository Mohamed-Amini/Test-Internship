import type { Summary, TaskFilter } from '../domain/selectors';
import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import type { IconName } from '../ui/icons';

export function greeting(hour: number, locale: Locale = defaultLocale): string {
  return messages[locale].greeting(hour);
}

export function subtitle(
  { total, active, percent }: Summary,
  locale: Locale = defaultLocale,
): string {
  return messages[locale].subtitle(total, active, percent);
}

export function progressHeadline({ total, done }: Summary, locale: Locale = defaultLocale): string {
  return messages[locale].progressHeadline(total, done);
}

export function progressNote({ total, percent }: Summary, locale: Locale = defaultLocale): string {
  return messages[locale].progressNote(total, percent);
}

export function listHeading(
  filter: TaskFilter,
  count: number,
  locale: Locale = defaultLocale,
): string {
  const dict = messages[locale];
  const scope = filter.category === 'all' ? dict.allTasks : dict.categories[filter.category];
  const status = filter.status === 'all' ? null : dict.statusHeadings[filter.status];

  return [scope, status, String(count)].filter((part) => part !== null).join(' \u00b7 ');
}

export interface EmptyState {
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
}

export function emptyState(
  filter: TaskFilter,
  totalTasks: number,
  locale: Locale = defaultLocale,
): EmptyState {
  const dict = messages[locale];
  const query = filter.query.trim();
  const listName = filter.category === 'all' ? null : dict.categories[filter.category];

  if (query !== '') {
    return { icon: 'search', ...dict.emptySearch(query) };
  }
  if (totalTasks === 0) {
    return { icon: 'list-check', ...dict.emptyFresh };
  }
  if (filter.status === 'done') {
    return { icon: 'circle-check', ...dict.emptyDone };
  }
  if (filter.status === 'active') {
    return { icon: 'circle-check', ...dict.emptyActive(listName) };
  }
  return { icon: 'list-check', ...dict.emptyList(listName ?? '') };
}
