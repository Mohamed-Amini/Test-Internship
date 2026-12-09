import type { Category } from './category';

export const maxTitleLength = 120;

export interface Task {
  readonly id: string;
  readonly title: string;
  readonly category: Category;
  readonly done: boolean;
  readonly createdAt: number;
  readonly completedAt: number | null;
}

export type TitleError = 'empty' | 'too-long';

export type TitleResult =
  | { readonly ok: true; readonly title: string }
  | { readonly ok: false; readonly error: TitleError };

export function parseTitle(raw: string): TitleResult {
  const title = raw.trim().replace(/\s+/g, ' ');

  if (title.length === 0) {
    return { ok: false, error: 'empty' };
  }
  if (title.length > maxTitleLength) {
    return { ok: false, error: 'too-long' };
  }
  return { ok: true, title };
}

export interface NewTask {
  readonly id: string;
  readonly title: string;
  readonly category: Category;
  readonly now: number;
}

export function createTask({ id, title, category, now }: NewTask): Task {
  return { id, title, category, done: false, createdAt: now, completedAt: null };
}

export function toggleTask(task: Task, now: number): Task {
  return task.done
    ? { ...task, done: false, completedAt: null }
    : { ...task, done: true, completedAt: now };
}

export function renameTask(task: Task, title: string): Task {
  return { ...task, title };
}
