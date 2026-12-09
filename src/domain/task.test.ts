import { describe, expect, it } from 'vitest';
import { isCategory } from './category';
import { createTask, maxTitleLength, parseTitle, renameTask, toggleTask } from './task';

const base = createTask({ id: 'a', title: 'Write report', category: 'work', now: 1000 });

describe('parseTitle', () => {
  it('trims and collapses whitespace', () => {
    expect(parseTitle('  buy   milk \n')).toEqual({ ok: true, title: 'buy milk' });
  });

  it('rejects an empty or blank title', () => {
    expect(parseTitle('')).toEqual({ ok: false, error: 'empty' });
    expect(parseTitle('   \t ')).toEqual({ ok: false, error: 'empty' });
  });

  it('accepts the maximum length and rejects one more', () => {
    expect(parseTitle('x'.repeat(maxTitleLength)).ok).toBe(true);
    expect(parseTitle('x'.repeat(maxTitleLength + 1))).toEqual({ ok: false, error: 'too-long' });
  });

  it('keeps markup as plain text', () => {
    expect(parseTitle('<img src=x onerror=alert(1)>')).toEqual({
      ok: true,
      title: '<img src=x onerror=alert(1)>',
    });
  });
});

describe('task', () => {
  it('starts active with no completion time', () => {
    expect(base).toEqual({
      id: 'a',
      title: 'Write report',
      category: 'work',
      done: false,
      createdAt: 1000,
      completedAt: null,
    });
  });

  it('records when it was completed and clears it again', () => {
    const done = toggleTask(base, 2000);
    expect(done).toMatchObject({ done: true, completedAt: 2000 });
    expect(toggleTask(done, 3000)).toMatchObject({ done: false, completedAt: null });
  });

  it('never mutates the original', () => {
    toggleTask(base, 2000);
    renameTask(base, 'Other');
    expect(base.done).toBe(false);
    expect(base.title).toBe('Write report');
  });

  it('renames without touching other fields', () => {
    expect(renameTask(base, 'Send report')).toEqual({ ...base, title: 'Send report' });
  });
});

describe('isCategory', () => {
  it('accepts known categories only', () => {
    expect(isCategory('study')).toBe(true);
    expect(isCategory('Study')).toBe(false);
    expect(isCategory(7)).toBe(false);
    expect(isCategory(undefined)).toBe(false);
  });
});
