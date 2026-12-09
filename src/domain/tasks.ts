import type { Task } from './task';

export type Tasks = readonly Task[];

export interface RemovedTask {
  readonly task: Task;
  readonly index: number;
}

export function addTask(tasks: Tasks, task: Task): Tasks {
  return [task, ...tasks];
}

export function updateTask(tasks: Tasks, id: string, change: (task: Task) => Task): Tasks {
  if (!tasks.some((task) => task.id === id)) {
    return tasks;
  }
  return tasks.map((task) => (task.id === id ? change(task) : task));
}

export function removeTask(
  tasks: Tasks,
  id: string,
): { readonly tasks: Tasks; readonly removed: RemovedTask | null } {
  const index = tasks.findIndex((task) => task.id === id);
  const task = tasks[index];

  if (task === undefined) {
    return { tasks, removed: null };
  }
  return { tasks: tasks.filter((_, position) => position !== index), removed: { task, index } };
}

export function restoreTask(tasks: Tasks, { task, index }: RemovedTask): Tasks {
  if (tasks.some((existing) => existing.id === task.id)) {
    return tasks;
  }
  const at = Math.min(index, tasks.length);
  return [...tasks.slice(0, at), task, ...tasks.slice(at)];
}
