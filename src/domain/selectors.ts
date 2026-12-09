import { categories, type Category } from './category';
import type { Task } from './task';
import type { Tasks } from './tasks';

export const statusFilters = ['all', 'active', 'done'] as const;

export type StatusFilter = (typeof statusFilters)[number];

export function isStatusFilter(value: unknown): value is StatusFilter {
  return typeof value === 'string' && (statusFilters as readonly string[]).includes(value);
}
export type CategoryFilter = Category | 'all';

export interface TaskFilter {
  readonly status: StatusFilter;
  readonly category: CategoryFilter;
  readonly query: string;
}

export const defaultFilter: TaskFilter = { status: 'all', category: 'all', query: '' };

export function normalizeText(value: string): string {
  return value.toLocaleLowerCase().replace(/ё/g, 'е');
}

export function matchesQuery(title: string, rawQuery: string): boolean {
  const query = normalizeText(rawQuery.trim());
  return query === '' || normalizeText(title).includes(query);
}

export function filterTasks(tasks: Tasks, filter: TaskFilter): Tasks {
  return tasks.filter(
    (task) =>
      (filter.status === 'all' || (filter.status === 'done') === task.done) &&
      (filter.category === 'all' || task.category === filter.category) &&
      matchesQuery(task.title, filter.query),
  );
}

export interface Summary {
  readonly total: number;
  readonly done: number;
  readonly active: number;
  readonly percent: number;
}

export function summarize(tasks: Tasks): Summary {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;

  return {
    total,
    done,
    active: total - done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export interface StatusCounts {
  readonly all: number;
  readonly active: number;
  readonly done: number;
}

export function statusCounts(tasks: Tasks, category: CategoryFilter): StatusCounts {
  const scoped = category === 'all' ? tasks : tasks.filter((task) => task.category === category);
  const done = scoped.filter((task) => task.done).length;

  return { all: scoped.length, active: scoped.length - done, done };
}

export function upNext(tasks: Tasks): Task | null {
  return tasks.find((task) => !task.done) ?? null;
}

export function countActiveByCategory(tasks: Tasks): Readonly<Record<Category, number>> {
  const counts = Object.fromEntries(categories.map((category) => [category, 0])) as Record<
    Category,
    number
  >;

  for (const task of tasks) {
    if (!task.done) {
      counts[task.category] += 1;
    }
  }
  return counts;
}
