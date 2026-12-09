import type { Category } from '../domain/category';
import {
  createTask,
  parseTitle,
  renameTask,
  toggleTask,
  type Task,
  type TitleError,
} from '../domain/task';
import {
  addTask,
  removeTask,
  restoreTask,
  updateTask,
  type RemovedTask,
  type Tasks,
} from '../domain/tasks';
import { createStore, type Store } from '../lib/store';
import { loadTasks, saveTasks, type KeyValueStorage } from '../storage/task-storage';

export interface TaskState {
  readonly tasks: Tasks;
  readonly undo: RemovedTask | null;
}

export interface TaskStoreOptions {
  readonly storage: KeyValueStorage;
  readonly now?: () => number;
  readonly newId?: () => string;
}

export type AddResult =
  { readonly ok: true; readonly task: Task } | { readonly ok: false; readonly error: TitleError };

export type RenameResult =
  { readonly ok: true } | { readonly ok: false; readonly error: TitleError };

export interface TaskStore {
  readonly store: Store<TaskState>;
  add: (title: string, category: Category) => AddResult;
  toggle: (id: string) => void;
  rename: (id: string, title: string) => RenameResult;
  remove: (id: string) => void;
  undoRemove: () => void;
  dismissUndo: () => void;
}

function withTasks(state: TaskState, tasks: Tasks): TaskState {
  return tasks === state.tasks ? state : { ...state, tasks };
}

export function createTaskStore({
  storage,
  now = Date.now,
  newId = () => crypto.randomUUID(),
}: TaskStoreOptions): TaskStore {
  const store = createStore<TaskState>({ tasks: loadTasks(storage), undo: null });

  let persisted = store.get().tasks;
  store.subscribe(({ tasks }) => {
    if (tasks !== persisted) {
      persisted = tasks;
      saveTasks(storage, tasks);
    }
  });

  return {
    store,

    add(rawTitle, category) {
      const parsed = parseTitle(rawTitle);
      if (!parsed.ok) {
        return parsed;
      }
      const task = createTask({ id: newId(), title: parsed.title, category, now: now() });
      store.update((state) => withTasks(state, addTask(state.tasks, task)));
      return { ok: true, task };
    },

    toggle(id) {
      store.update((state) =>
        withTasks(
          state,
          updateTask(state.tasks, id, (task) => toggleTask(task, now())),
        ),
      );
    },

    rename(id, rawTitle) {
      const parsed = parseTitle(rawTitle);
      if (!parsed.ok) {
        return parsed;
      }
      store.update((state) =>
        withTasks(
          state,
          updateTask(state.tasks, id, (task) => renameTask(task, parsed.title)),
        ),
      );
      return { ok: true };
    },

    remove(id) {
      store.update((state) => {
        const { tasks, removed } = removeTask(state.tasks, id);
        return removed === null ? state : { tasks, undo: removed };
      });
    },

    undoRemove() {
      store.update((state) =>
        state.undo === null ? state : { tasks: restoreTask(state.tasks, state.undo), undo: null },
      );
    },

    dismissUndo() {
      store.update((state) => (state.undo === null ? state : { ...state, undo: null }));
    },
  };
}
