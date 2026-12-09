import { beforeEach, describe, expect, it } from 'vitest';
import { createTask, toggleTask } from '../domain/task';
import {
  loadTasks,
  parseStoredTasks,
  saveTasks,
  storageKey,
  storageVersion,
  type KeyValueStorage,
} from './task-storage';

const valid = {
  id: 'a',
  title: 'Write report',
  category: 'work',
  done: false,
  createdAt: 1000,
  completedAt: null,
};

const envelope = (tasks: unknown): string => JSON.stringify({ version: storageVersion, tasks });

const broken: KeyValueStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('quota exceeded');
  },
};

beforeEach(() => {
  localStorage.clear();
});

describe('saving and loading', () => {
  it('round-trips tasks through localStorage', () => {
    const tasks = [
      toggleTask(createTask({ id: 'a', title: 'One', category: 'study', now: 1 }), 5),
      createTask({ id: 'b', title: 'Two', category: 'health', now: 2 }),
    ];

    expect(saveTasks(localStorage, tasks)).toBe(true);
    expect(loadTasks(localStorage)).toEqual(tasks);
  });

  it('starts empty when nothing was saved', () => {
    expect(loadTasks(localStorage)).toEqual([]);
  });

  it('writes a versioned envelope', () => {
    saveTasks(localStorage, []);
    expect(JSON.parse(localStorage.getItem(storageKey) ?? '')).toEqual({
      version: storageVersion,
      tasks: [],
    });
  });

  it('does not throw when storage is blocked or full', () => {
    expect(loadTasks(broken)).toEqual([]);
    expect(saveTasks(broken, [])).toBe(false);
  });
});

describe('parseStoredTasks', () => {
  it('survives corrupt JSON', () => {
    expect(parseStoredTasks('{not json')).toEqual([]);
  });

  it.each([
    ['null', 'null'],
    ['a bare array', '[]'],
    ['a string', '"hello"'],
    ['an unknown version', JSON.stringify({ version: 99, tasks: [valid] })],
    ['a missing task list', JSON.stringify({ version: storageVersion })],
    ['a task list that is not an array', JSON.stringify({ version: storageVersion, tasks: {} })],
  ])('ignores %s', (_name, raw) => {
    expect(parseStoredTasks(raw)).toEqual([]);
  });

  it('keeps valid tasks and drops invalid ones', () => {
    const tasks = parseStoredTasks(
      envelope([
        valid,
        null,
        'text',
        { ...valid, id: '' },
        { ...valid, id: 'b', title: '   ' },
        { ...valid, id: 'c', title: 'x'.repeat(500) },
        { ...valid, id: 'd', category: 'hobby' },
        { ...valid, id: 'e', done: 'yes' },
        { ...valid, id: 'f', createdAt: 'yesterday' },
        { ...valid, id: 'g', createdAt: null },
      ]),
    );

    expect(tasks.map((task) => task.id)).toEqual(['a']);
  });

  it('drops duplicate ids and keeps the first', () => {
    const tasks = parseStoredTasks(envelope([valid, { ...valid, title: 'Copy' }]));
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.title).toBe('Write report');
  });

  it('repairs completion data that does not match the done flag', () => {
    const [open, finished] = parseStoredTasks(
      envelope([
        { ...valid, id: 'x', done: false, completedAt: 5 },
        { ...valid, id: 'y', done: true, completedAt: null },
      ]),
    );

    expect(open?.completedAt).toBeNull();
    expect(finished?.completedAt).toBe(1000);
  });

  it('does not pass unknown fields through', () => {
    const [task] = parseStoredTasks(envelope([{ ...valid, admin: true }]));
    expect(task).not.toHaveProperty('admin');
  });
});
