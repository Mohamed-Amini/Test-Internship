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
  readonly undoStack: readonly RemovedTask[];
  readonly storageError: boolean;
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
  syncFromStorage: () => void;
}

function withTasks(state: TaskState, tasks: Tasks): TaskState {
  return tasks === state.tasks ? state : { ...state, tasks };
}

function defaultNewId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createTaskStore({
  storage,
  now = Date.now,
  newId = defaultNewId,
}: TaskStoreOptions): TaskStore {
  const store = createStore<TaskState>({
    tasks: loadTasks(storage),
    undo: null,
    undoStack: [],
    storageError: false,
  });

  let persisted = store.get().tasks;
  store.subscribe(({ tasks }) => {
    if (tasks !== persisted) {
      persisted = tasks;
      const saved = saveTasks(storage, tasks);
      store.update((state) =>
        state.storageError === !saved ? state : { ...state, storageError: !saved },
      );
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
        if (removed === null) {
          return state;
        }
        return { ...state, tasks, undo: removed, undoStack: [...state.undoStack, removed] };
      });
    },

    undoRemove() {
      store.update((state) => {
        const latest = state.undoStack[state.undoStack.length - 1];
        if (latest === undefined) {
          return state;
        }
        const undoStack = state.undoStack.slice(0, -1);
        return {
          ...state,
          tasks: restoreTask(state.tasks, latest),
          undo: null,
          undoStack,
        };
      });
    },

    dismissUndo() {
      store.update((state) => (state.undo === null ? state : { ...state, undo: null }));
    },

    syncFromStorage() {
      const next = loadTasks(storage);
      persisted = next;
      store.set({ tasks: next, undo: null, undoStack: [], storageError: false });
    },
  };
}
