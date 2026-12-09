import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTasks, saveTasks } from '../storage/task-storage';
import { createTaskStore, type TaskStore } from './task-store';

function setup(): TaskStore {
  let clock = 1000;
  let counter = 0;
  return createTaskStore({
    storage: localStorage,
    now: () => (clock += 10),
    newId: () => `id-${String((counter += 1))}`,
  });
}

const titles = (tasks: readonly { title: string }[]): string[] => tasks.map((task) => task.title);

beforeEach(() => {
  localStorage.clear();
});

describe('add', () => {
  it('adds the newest task first with a clean title', () => {
    const tasks = setup();

    tasks.add('first', 'work');
    const result = tasks.add('  second  ', 'study');

    expect(result).toMatchObject({
      ok: true,
      task: { id: 'id-2', title: 'second', category: 'study' },
    });
    expect(titles(tasks.store.get().tasks)).toEqual(['second', 'first']);
  });

  it('rejects an invalid title and changes nothing', () => {
    const tasks = setup();
    const listener = vi.fn();
    tasks.store.subscribe(listener);

    expect(tasks.add('   ', 'work')).toEqual({ ok: false, error: 'empty' });
    expect(tasks.add('x'.repeat(121), 'work')).toEqual({ ok: false, error: 'too-long' });
    expect(tasks.store.get().tasks).toHaveLength(0);
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('toggle and rename', () => {
  it('marks a task done and back', () => {
    const tasks = setup();
    tasks.add('a', 'work');

    tasks.toggle('id-1');
    expect(tasks.store.get().tasks[0]).toMatchObject({ done: true, completedAt: 1020 });

    tasks.toggle('id-1');
    expect(tasks.store.get().tasks[0]).toMatchObject({ done: false, completedAt: null });
  });

  it('renames a task and validates the new title', () => {
    const tasks = setup();
    tasks.add('old', 'work');

    expect(tasks.rename('id-1', ' new ')).toEqual({ ok: true });
    expect(tasks.rename('id-1', '')).toEqual({ ok: false, error: 'empty' });
    expect(titles(tasks.store.get().tasks)).toEqual(['new']);
  });

  it('ignores an unknown id without notifying subscribers', () => {
    const tasks = setup();
    tasks.add('a', 'work');
    const listener = vi.fn();
    tasks.store.subscribe(listener);

    tasks.toggle('nope');
    tasks.remove('nope');

    expect(listener).not.toHaveBeenCalled();
  });
});

describe('remove and undo', () => {
  it('removes a task and lets the user bring it back in place', () => {
    const tasks = setup();
    tasks.add('a', 'work');
    tasks.add('b', 'work');
    tasks.add('c', 'work');

    tasks.remove('id-2');
    expect(titles(tasks.store.get().tasks)).toEqual(['c', 'a']);
    expect(tasks.store.get().undo?.task.title).toBe('b');

    tasks.undoRemove();
    expect(titles(tasks.store.get().tasks)).toEqual(['c', 'b', 'a']);
    expect(tasks.store.get().undo).toBeNull();
  });

  it('restores multiple removals in reverse order', () => {
    const tasks = setup();
    tasks.add('a', 'work');
    tasks.add('b', 'work');

    tasks.remove('id-1');
    tasks.remove('id-2');
    tasks.undoRemove();
    expect(titles(tasks.store.get().tasks)).toEqual(['b']);

    tasks.undoRemove();
    expect(titles(tasks.store.get().tasks)).toEqual(['b', 'a']);
  });

  it('hides the toast on dismissUndo while keeping undo history', () => {
    const tasks = setup();
    tasks.add('a', 'work');
    tasks.remove('id-1');

    tasks.dismissUndo();
    expect(tasks.store.get().undo).toBeNull();

    tasks.undoRemove();
    expect(titles(tasks.store.get().tasks)).toEqual(['a']);
  });
});

describe('persistence', () => {
  it('saves every change so a reload shows the same list', () => {
    const tasks = setup();
    tasks.add('keep', 'health');
    tasks.add('finish', 'work');
    tasks.toggle('id-2');
    tasks.rename('id-1', 'keep going');

    const reloaded = createTaskStore({ storage: localStorage });

    expect(reloaded.store.get().tasks).toEqual(tasks.store.get().tasks);
    expect(titles(reloaded.store.get().tasks)).toEqual(['finish', 'keep going']);
  });

  it('persists a removal but not the undo state', () => {
    const tasks = setup();
    tasks.add('a', 'work');
    tasks.remove('id-1');

    expect(loadTasks(localStorage)).toEqual([]);
    expect(createTaskStore({ storage: localStorage }).store.get().undo).toBeNull();
  });

  it('writes only when the task list changed', () => {
    const tasks = setup();
    tasks.add('a', 'work');
    tasks.remove('id-1');
    const writes = vi.spyOn(Storage.prototype, 'setItem');

    tasks.dismissUndo();

    expect(writes).not.toHaveBeenCalled();
    writes.mockRestore();
  });

  it('starts from whatever valid tasks were already saved', () => {
    saveTasks(localStorage, [
      { id: 'z', title: 'saved', category: 'study', done: true, createdAt: 1, completedAt: 2 },
    ]);

    expect(titles(createTaskStore({ storage: localStorage }).store.get().tasks)).toEqual(['saved']);
  });

  it('keeps working in memory when saving fails', () => {
    const tasks = createTaskStore({
      storage: {
        getItem: () => null,
        setItem: () => {
          throw new Error('quota exceeded');
        },
      },
    });

    expect(tasks.add('still works', 'work').ok).toBe(true);
    expect(titles(tasks.store.get().tasks)).toEqual(['still works']);
  });
});
