import { describe, expect, it } from 'vitest';
import { createTask, type Task } from './task';
import { addTask, removeTask, restoreTask, updateTask } from './tasks';

const make = (id: string): Task =>
  createTask({ id, title: `Task ${id}`, category: 'personal', now: 1 });
const ids = (tasks: readonly { id: string }[]): string[] => tasks.map((task) => task.id);

describe('addTask', () => {
  it('puts the newest task first', () => {
    expect(ids(addTask([make('a'), make('b')], make('c')))).toEqual(['c', 'a', 'b']);
  });
});

describe('updateTask', () => {
  it('changes only the matching task', () => {
    const tasks = [make('a'), make('b')];
    const next = updateTask(tasks, 'b', (task) => ({ ...task, done: true }));

    expect(next.map((task) => task.done)).toEqual([false, true]);
    expect(tasks.map((task) => task.done)).toEqual([false, false]);
  });

  it('returns the same list when the id is unknown', () => {
    const tasks = [make('a')];
    expect(updateTask(tasks, 'zzz', (task) => ({ ...task, done: true }))).toBe(tasks);
  });
});

describe('removeTask', () => {
  it('removes a task and reports where it was', () => {
    const { tasks, removed } = removeTask([make('a'), make('b'), make('c')], 'b');

    expect(ids(tasks)).toEqual(['a', 'c']);
    expect(removed?.index).toBe(1);
    expect(removed?.task.id).toBe('b');
  });

  it('does nothing for an unknown id', () => {
    const tasks = [make('a')];
    const result = removeTask(tasks, 'zzz');

    expect(result.tasks).toBe(tasks);
    expect(result.removed).toBeNull();
  });
});

describe('restoreTask', () => {
  it('puts the task back at its old position', () => {
    const { tasks, removed } = removeTask([make('a'), make('b'), make('c')], 'b');
    if (removed === null) {
      throw new Error('expected a removed task');
    }
    expect(ids(restoreTask(tasks, removed))).toEqual(['a', 'b', 'c']);
  });

  it('clamps the position when the list became shorter', () => {
    expect(ids(restoreTask([make('a')], { task: make('z'), index: 9 }))).toEqual(['a', 'z']);
  });

  it('never creates a duplicate', () => {
    const tasks = [make('a')];
    expect(restoreTask(tasks, { task: make('a'), index: 0 })).toBe(tasks);
  });
});
