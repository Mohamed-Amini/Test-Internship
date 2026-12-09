export type Listener<S> = (state: S) => void;

export interface Store<S> {
  get: () => S;
  set: (next: S) => void;
  update: (updater: (current: S) => S) => void;
  subscribe: (listener: Listener<S>) => () => void;
}

export function createStore<S>(initial: S): Store<S> {
  let state = initial;
  const listeners = new Set<Listener<S>>();

  const set = (next: S): void => {
    if (Object.is(next, state)) {
      return;
    }
    state = next;
    listeners.forEach((listener) => {
      listener(state);
    });
  };

  return {
    get: () => state,
    set,
    update: (updater) => {
      set(updater(state));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
