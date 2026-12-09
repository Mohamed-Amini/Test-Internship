import { describe, expect, it } from 'vitest';
import type { Category } from './category';
import {
  countActiveByCategory,
  defaultFilter,
  filterTasks,
  isStatusFilter,
  statusCounts,
  summarize,
  upNext,
} from './selectors';
import { createTask, toggleTask, type Task } from './task';

const make = (id: string, title: string, category: Category, done = false): Task => {
  const task = createTask({ id, title, category, now: 1 });
  return done ? toggleTask(task, 2) : task;
};

const tasks = [
  make('1', 'Buy groceries', 'personal'),
  make('2', 'Quarterly report', 'work', true),
  make('3', 'Read chapter 4', 'study'),
  make('4', 'Morning run', 'health', true),
  make('5', 'Report bug', 'work'),
];

const titles = (filtered: readonly { title: string }[]): string[] =>
  filtered.map((task) => task.title);

describe('filterTasks', () => {
  it('returns everything by default', () => {
    expect(filterTasks(tasks, defaultFilter)).toHaveLength(5);
  });

  it('filters by status', () => {
    expect(filterTasks(tasks, { ...defaultFilter, status: 'done' })).toHaveLength(2);
    expect(filterTasks(tasks, { ...defaultFilter, status: 'active' })).toHaveLength(3);
  });

  it('filters by category', () => {
    expect(titles(filterTasks(tasks, { ...defaultFilter, category: 'work' }))).toEqual([
      'Quarterly report',
      'Report bug',
    ]);
  });

  it('searches titles ignoring case and surrounding spaces', () => {
    expect(titles(filterTasks(tasks, { ...defaultFilter, query: '  REPORT ' }))).toEqual([
      'Quarterly report',
      'Report bug',
    ]);
  });

  it('combines every filter', () => {
    const filter = { status: 'active', category: 'work', query: 'report' } as const;
    expect(titles(filterTasks(tasks, filter))).toEqual(['Report bug']);
  });

  it('returns nothing when nothing matches', () => {
    expect(filterTasks(tasks, { ...defaultFilter, query: 'zebra' })).toEqual([]);
  });
});

describe('summarize', () => {
  it('counts and rounds the percentage', () => {
    expect(summarize(tasks)).toEqual({ total: 5, done: 2, active: 3, percent: 40 });
    expect(summarize(tasks.slice(0, 3))).toMatchObject({ done: 1, percent: 33 });
  });

  it('handles an empty list without dividing by zero', () => {
    expect(summarize([])).toEqual({ total: 0, done: 0, active: 0, percent: 0 });
  });
});

describe('countActiveByCategory', () => {
  it('counts only unfinished tasks and includes empty categories', () => {
    expect(countActiveByCategory(tasks)).toEqual({ personal: 1, work: 1, study: 1, health: 0 });
    expect(countActiveByCategory([])).toEqual({ personal: 0, work: 0, study: 0, health: 0 });
  });
});

describe('statusCounts', () => {
  it('counts every status across all categories', () => {
    expect(statusCounts(tasks, 'all')).toEqual({ all: 5, active: 3, done: 2 });
  });

  it('scopes the counts to one category', () => {
    expect(statusCounts(tasks, 'work')).toEqual({ all: 2, active: 1, done: 1 });
    expect(statusCounts(tasks, 'health')).toEqual({ all: 1, active: 0, done: 1 });
  });
});

describe('upNext', () => {
  it('returns the first unfinished task', () => {
    expect(upNext(tasks)?.id).toBe('1');
    expect(upNext(tasks.slice(1))?.id).toBe('3');
  });

  it('returns null when nothing is left', () => {
    expect(upNext([])).toBeNull();
    expect(upNext(tasks.filter((task) => task.done))).toBeNull();
  });
});

describe('isStatusFilter', () => {
  it('accepts the three statuses only', () => {
    expect(['all', 'active', 'done'].every(isStatusFilter)).toBe(true);
    expect(isStatusFilter('Done')).toBe(false);
    expect(isStatusFilter(undefined)).toBe(false);
  });
});
