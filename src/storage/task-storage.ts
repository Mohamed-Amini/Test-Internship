import { isCategory } from '../domain/category';
import { parseTitle, type Task } from '../domain/task';
import type { Tasks } from '../domain/tasks';

export const storageKey = 'daylist:tasks';
export const storageVersion = 1;

export interface KeyValueStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toTask(value: unknown): Task | null {
  if (!isRecord(value)) {
    return null;
  }
  const { id, title, category, done, createdAt, completedAt } = value;
  const parsed = typeof title === 'string' ? parseTitle(title) : null;

  if (
    typeof id !== 'string' ||
    id === '' ||
    parsed?.ok !== true ||
    !isCategory(category) ||
    typeof done !== 'boolean' ||
    typeof createdAt !== 'number' ||
    !Number.isFinite(createdAt)
  ) {
    return null;
  }

  const finishedAt =
    typeof completedAt === 'number' && Number.isFinite(completedAt) ? completedAt : createdAt;

  return {
    id,
    title: parsed.title,
    category,
    done,
    createdAt,
    completedAt: done ? finishedAt : null,
  };
}

export function parseStoredTasks(raw: string | null): Tasks {
  if (raw === null) {
    return [];
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!isRecord(data) || data.version !== storageVersion || !Array.isArray(data.tasks)) {
    return [];
  }

  const seen = new Set<string>();
  const tasks: Task[] = [];

  for (const item of data.tasks as unknown[]) {
    const task = toTask(item);
    if (task !== null && !seen.has(task.id)) {
      seen.add(task.id);
      tasks.push(task);
    }
  }
  return tasks;
}

export function loadTasks(storage: KeyValueStorage): Tasks {
  try {
    return parseStoredTasks(storage.getItem(storageKey));
  } catch {
    return [];
  }
}

export function saveTasks(storage: KeyValueStorage, tasks: Tasks): boolean {
  try {
    storage.setItem(storageKey, JSON.stringify({ version: storageVersion, tasks }));
    return true;
  } catch {
    return false;
  }
}
