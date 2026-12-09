import { describe, expect, it, vi } from 'vitest';
import { createStore } from './store';

describe('createStore', () => {
  it('returns the initial state', () => {
    const store = createStore({ count: 1 });
    expect(store.get()).toEqual({ count: 1 });
  });

  it('notifies subscribers with the new state', () => {
    const store = createStore(0);
    const listener = vi.fn();
    store.subscribe(listener);

    store.set(5);

    expect(listener).toHaveBeenCalledExactlyOnceWith(5);
    expect(store.get()).toBe(5);
  });

  it('does not notify when the value is unchanged', () => {
    const store = createStore(3);
    const listener = vi.fn();
    store.subscribe(listener);

    store.set(3);

    expect(listener).not.toHaveBeenCalled();
  });

  it('applies an updater to the current state', () => {
    const store = createStore(2);

    store.update((current) => current * 10);

    expect(store.get()).toBe(20);
  });

  it('stops notifying after unsubscribe', () => {
    const store = createStore(0);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    unsubscribe();
    store.set(1);

    expect(listener).not.toHaveBeenCalled();
  });
});
