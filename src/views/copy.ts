import { categoryLabels } from '../domain/category';
import type { Summary, TaskFilter } from '../domain/selectors';
import type { IconName } from '../ui/icons';

export function greeting(hour: number): string {
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

export function subtitle({ total, active, percent }: Summary): string {
  if (total === 0) {
    return 'Nothing planned yet.';
  }
  if (percent === 100) {
    return 'All done for today.';
  }
  return `${String(active)} ${active === 1 ? 'thing' : 'things'} to go.`;
}

export function progressHeadline({ total, done }: Summary): string {
  return total === 0 ? 'No tasks yet' : `${String(done)} of ${String(total)} done`;
}

export function progressNote({ total, percent }: Summary): string {
  if (total === 0) {
    return 'Add one to begin';
  }
  if (percent === 100) {
    return 'Nicely done';
  }
  return percent >= 50 ? 'More than halfway' : 'Just getting started';
}

export function listHeading(filter: TaskFilter, count: number): string {
  const scope = filter.category === 'all' ? 'All tasks' : categoryLabels[filter.category];
  const status = { all: null, active: 'Active', done: 'Completed' }[filter.status];

  return [scope, status, String(count)].filter((part) => part !== null).join(' · ');
}

export interface EmptyState {
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
}

export function emptyState(filter: TaskFilter, totalTasks: number): EmptyState {
  const query = filter.query.trim();
  const list = filter.category === 'all' ? '' : ` in ${categoryLabels[filter.category]}`;

  if (query !== '') {
    return {
      icon: 'search',
      title: 'No matches',
      text: `Nothing found for “${query}”. Try another word.`,
    };
  }
  if (totalTasks === 0) {
    return {
      icon: 'list-check',
      title: 'A fresh page',
      text: 'Add your first task and it will show up here.',
    };
  }
  if (filter.status === 'done') {
    return {
      icon: 'circle-check',
      title: 'Nothing finished yet',
      text: 'Tasks you complete will appear here.',
    };
  }
  if (filter.status === 'active') {
    return { icon: 'circle-check', title: 'All caught up', text: `Nothing left to do${list}.` };
  }
  return {
    icon: 'list-check',
    title: `Nothing${list}`,
    text: 'Add a task to this list from the field above.',
  };
}
