import type { TaskFilter } from '../domain/selectors';
import type { Locale } from '../i18n/locale';
import type { Store } from '../lib/store';
import type { TaskStore } from '../state/task-store';

export interface Context {
  readonly app: HTMLElement;
  readonly tasks: TaskStore;
  readonly filter: Store<TaskFilter>;
  readonly editing: Store<string | null>;
  readonly locale: Store<Locale>;
  readonly signal: AbortSignal;
}

export function closestOf(event: Event, selector: string): HTMLElement | null {
  return event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
}

export function requireInput(app: HTMLElement, selector: string): HTMLInputElement {
  const input = app.querySelector<HTMLInputElement>(selector);
  if (input === null) {
    throw new Error(`Missing input "${selector}"`);
  }
  return input;
}
