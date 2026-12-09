import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { click } from '../test-support/events';
import { mountPage, type Page } from '../test-support/page';

let page: Page | undefined;

function mount(): Page {
  page = mountPage();
  page.tasks.add('First', 'work');
  page.tasks.add('Second', 'study');
  return page;
}

const toast = (): HTMLElement => {
  const node = document.querySelector<HTMLElement>('.toast');
  if (node === null) {
    throw new Error('missing toast');
  }
  return node;
};

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => {
  page?.dispose();
  page = undefined;
  vi.useRealTimers();
});

describe('toast', () => {
  it('stays hidden until something is deleted', () => {
    mount();
    expect(toast().classList.contains('toast--visible')).toBe(false);
    expect(toast().children).toHaveLength(0);
  });

  it('appears after a delete with an undo button', () => {
    const { tasks } = mount();

    tasks.remove('id-1');

    expect(toast().classList.contains('toast--visible')).toBe(true);
    expect(toast().textContent).toContain('Task deleted');
    expect(toast().querySelector('[data-action="undo"]')?.textContent).toBe('Undo');
  });

  it('brings the task back when undo is pressed', () => {
    const { tasks } = mount();
    tasks.remove('id-1');

    click(toast().querySelector('[data-action="undo"]'));

    expect(tasks.store.get().tasks.map((task) => task.title)).toEqual(['Second', 'First']);
    expect(toast().classList.contains('toast--visible')).toBe(false);
  });

  it('disappears on its own after six seconds and can no longer be undone', () => {
    const { tasks } = mount();
    tasks.remove('id-1');

    vi.advanceTimersByTime(5999);
    expect(toast().classList.contains('toast--visible')).toBe(true);

    vi.advanceTimersByTime(1);
    expect(toast().classList.contains('toast--visible')).toBe(false);
    expect(tasks.store.get().undo).toBeNull();

    vi.advanceTimersByTime(300);
    expect(toast().children).toHaveLength(0);
  });

  it('restarts the timer when another task is deleted', () => {
    const { tasks } = mount();
    tasks.remove('id-1');
    vi.advanceTimersByTime(4000);

    tasks.remove('id-2');
    vi.advanceTimersByTime(4000);

    expect(toast().classList.contains('toast--visible')).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(toast().classList.contains('toast--visible')).toBe(false);
  });
});
