import type { Category } from '../domain/category';
import type { StatusFilter } from '../domain/selectors';
import type { TitleError } from '../domain/task';
import type { Locale } from './locale';

function pluralRu(count: number, forms: readonly [string, string, string]): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 19) {
    return forms[2];
  }
  if (mod10 === 1) {
    return forms[0];
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return forms[1];
  }
  return forms[2];
}

export interface Messages {
  readonly dateLocale: string;
  readonly skipToTasks: string;
  readonly sidebarLabel: string;
  readonly navLabel: string;
  readonly filterBarLabel: string;
  readonly overviewLabel: string;
  readonly listsHeading: string;
  readonly allTasks: string;
  readonly activeSrSuffix: (count: number) => string;
  readonly categories: Readonly<Record<Category, string>>;
  readonly statusFilters: Readonly<Record<StatusFilter, string>>;
  readonly statusHeadings: Readonly<Record<'active' | 'done', string>>;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly composerPlaceholder: string;
  readonly composerLabel: string;
  readonly composerLegend: string;
  readonly composerHint: readonly [string, string, string, string];
  readonly cancel: string;
  readonly addTask: string;
  readonly composerErrors: Readonly<Record<TitleError, string>>;
  readonly todayTitle: string;
  readonly upNextTitle: string;
  readonly shortcutsTitle: string;
  readonly shortcuts: readonly { readonly keys: readonly string[]; readonly text: string }[];
  readonly markDone: string;
  readonly markDoneAria: (title: string) => string;
  readonly editTaskAria: (title: string) => string;
  readonly deleteTaskAria: (title: string) => string;
  readonly taskNameLabel: string;
  readonly ringAria: (percent: number) => string;
  readonly toastDeleted: string;
  readonly toastUndo: string;
  readonly storageError: string;
  readonly toggleLabel: string;
  readonly toggleAria: string;
  readonly greeting: (hour: number) => string;
  readonly subtitle: (total: number, active: number, percent: number) => string;
  readonly progressHeadline: (total: number, done: number) => string;
  readonly progressNote: (total: number, percent: number) => string;
  readonly upNextEmpty: (totalTasks: number) => string;
  readonly emptySearch: (query: string) => { readonly title: string; readonly text: string };
  readonly emptyFresh: { readonly title: string; readonly text: string };
  readonly emptyDone: { readonly title: string; readonly text: string };
  readonly emptyActive: (listName: string | null) => {
    readonly title: string;
    readonly text: string;
  };
  readonly emptyList: (listName: string) => { readonly title: string; readonly text: string };
}

export const messages: Readonly<Record<Locale, Messages>> = {
  ru: {
    dateLocale: 'ru-RU',
    skipToTasks: 'Перейти к задачам',
    sidebarLabel: 'Списки',
    navLabel: 'Списки задач',
    filterBarLabel: 'Показать задачи',
    overviewLabel: 'Обзор',
    listsHeading: 'Списки',
    allTasks: 'Все задачи',
    activeSrSuffix: (count) => ` ${pluralRu(count, ['активная', 'активные', 'активных'])}`,
    categories: {
      personal: 'Личное',
      work: 'Работа',
      study: 'Учёба',
      health: 'Здоровье',
    },
    statusFilters: {
      all: 'Все',
      active: 'Активные',
      done: 'Готово',
    },
    statusHeadings: {
      active: 'Активные',
      done: 'Выполненные',
    },
    searchLabel: 'Поиск задач',
    searchPlaceholder: 'Поиск задач',
    composerPlaceholder: 'Добавить задачу',
    composerLabel: 'Новая задача',
    composerLegend: 'Список',
    composerHint: ['Enter', ' добавить ', 'Esc', ' отмена'],
    cancel: 'Отмена',
    addTask: 'Добавить',
    composerErrors: {
      empty: 'Сначала введите задачу',
      'too-long': 'Не длиннее 120 символов',
    },
    todayTitle: 'Сегодня',
    upNextTitle: 'Далее',
    shortcutsTitle: 'Клавиши',
    shortcuts: [
      { keys: ['/'], text: 'добавить задачу' },
      { keys: ['Enter'], text: 'сохранить' },
      { keys: ['Esc'], text: 'закрыть форму' },
      { keys: ['Ctrl', 'Z'], text: 'отменить удаление' },
      { keys: ['Клик'], text: 'переименовать задачу' },
    ],
    markDone: 'Готово',
    markDoneAria: (title) => `Отметить выполненной: ${title}`,
    editTaskAria: (title) => `Редактировать задачу: ${title}`,
    deleteTaskAria: (title) => `Удалить задачу: ${title}`,
    taskNameLabel: 'Название задачи',
    ringAria: (percent) => `${String(percent)}% выполнено`,
    toastDeleted: 'Задача удалена',
    toastUndo: 'Отменить',
    storageError: 'Не удалось сохранить задачи в браузере',
    toggleLabel: 'EN',
    toggleAria: 'Switch to English',
    greeting(hour) {
      if (hour < 12) {
        return 'Доброе утро';
      }
      return hour < 18 ? 'Добрый день' : 'Добрый вечер';
    },
    subtitle(total, active, percent) {
      if (total === 0) {
        return 'Пока ничего не запланировано.';
      }
      if (percent === 100) {
        return 'На сегодня всё готово.';
      }
      const verb = active % 10 === 1 && active % 100 !== 11 ? 'Осталась' : 'Осталось';
      return `${verb} ${String(active)} ${pluralRu(active, ['задача', 'задачи', 'задач'])}.`;
    },
    progressHeadline(total, done) {
      return total === 0 ? 'Задач пока нет' : `${String(done)} из ${String(total)} готово`;
    },
    progressNote(total, percent) {
      if (total === 0) {
        return 'Добавьте первую, чтобы начать';
      }
      if (percent === 0) {
        return 'Ещё не начато';
      }
      if (percent === 100) {
        return 'Отличная работа';
      }
      if (percent === 50) {
        return 'Половина пути';
      }
      return percent > 50 ? 'Больше половины' : 'Хорошее начало';
    },
    upNextEmpty(totalTasks) {
      return totalTasks === 0 ? 'Пока ничего не запланировано.' : 'Всё выполнено. Хорошего дня.';
    },
    emptySearch: (query) => ({
      title: 'Ничего не найдено',
      text: `По запросу «${query}» ничего нет. Попробуйте другое слово.`,
    }),
    emptyFresh: {
      title: 'Чистый лист',
      text: 'Добавьте первую задачу, и она появится здесь.',
    },
    emptyDone: {
      title: 'Пока ничего не завершено',
      text: 'Выполненные задачи появятся здесь.',
    },
    emptyActive: (listName) => ({
      title: 'Всё выполнено',
      text:
        listName === null ? 'Не осталось активных задач.' : `В списке «${listName}» всё готово.`,
    }),
    emptyList: (listName) => ({
      title: `Пусто: ${listName}`,
      text: 'Добавьте задачу в этот список с помощью поля выше.',
    }),
  },
  en: {
    dateLocale: 'en-GB',
    skipToTasks: 'Skip to tasks',
    sidebarLabel: 'Lists',
    navLabel: 'Task lists',
    filterBarLabel: 'Show tasks',
    overviewLabel: 'Overview',
    listsHeading: 'Lists',
    allTasks: 'All tasks',
    activeSrSuffix: () => ' active',
    categories: {
      personal: 'Personal',
      work: 'Work',
      study: 'Study',
      health: 'Health',
    },
    statusFilters: {
      all: 'All',
      active: 'Active',
      done: 'Done',
    },
    statusHeadings: {
      active: 'Active',
      done: 'Completed',
    },
    searchLabel: 'Search tasks',
    searchPlaceholder: 'Search tasks',
    composerPlaceholder: 'Add a task',
    composerLabel: 'New task',
    composerLegend: 'List',
    composerHint: ['Enter', ' to add ', 'Esc', ' to cancel'],
    cancel: 'Cancel',
    addTask: 'Add task',
    composerErrors: {
      empty: 'Write a task first',
      'too-long': 'Keep it under 120 characters',
    },
    todayTitle: 'Today',
    upNextTitle: 'Up next',
    shortcutsTitle: 'Shortcuts',
    shortcuts: [
      { keys: ['/'], text: 'add a task' },
      { keys: ['Enter'], text: 'save it' },
      { keys: ['Esc'], text: 'close the form' },
      { keys: ['Ctrl', 'Z'], text: 'undo a delete' },
      { keys: ['Click'], text: 'a task to rename' },
    ],
    markDone: 'Mark done',
    markDoneAria: (title) => `Mark done: ${title}`,
    editTaskAria: (title) => `Edit task: ${title}`,
    deleteTaskAria: (title) => `Delete task: ${title}`,
    taskNameLabel: 'Task name',
    ringAria: (percent) => `${String(percent)}% of tasks done`,
    toastDeleted: 'Task deleted',
    toastUndo: 'Undo',
    storageError: 'Could not save tasks to browser storage',
    toggleLabel: 'RU',
    toggleAria: 'Переключить на русский',
    greeting(hour) {
      if (hour < 12) {
        return 'Good morning';
      }
      return hour < 18 ? 'Good afternoon' : 'Good evening';
    },
    subtitle(total, active, percent) {
      if (total === 0) {
        return 'Nothing planned yet.';
      }
      if (percent === 100) {
        return 'All done for today.';
      }
      return `${String(active)} ${active === 1 ? 'thing' : 'things'} to go.`;
    },
    progressHeadline(total, done) {
      return total === 0 ? 'No tasks yet' : `${String(done)} of ${String(total)} done`;
    },
    progressNote(total, percent) {
      if (total === 0) {
        return 'Add one to begin';
      }
      if (percent === 0) {
        return 'Not started yet';
      }
      if (percent === 100) {
        return 'Nicely done';
      }
      if (percent === 50) {
        return 'Halfway there';
      }
      return percent > 50 ? 'More than halfway' : 'Just getting started';
    },
    upNextEmpty(totalTasks) {
      return totalTasks === 0 ? 'Nothing planned yet.' : 'Nothing left. Enjoy the day.';
    },
    emptySearch: (query) => ({
      title: 'No matches',
      text: `Nothing found for \u201c${query}\u201d. Try another word.`,
    }),
    emptyFresh: {
      title: 'A fresh page',
      text: 'Add your first task and it will show up here.',
    },
    emptyDone: {
      title: 'Nothing finished yet',
      text: 'Tasks you complete will appear here.',
    },
    emptyActive: (listName) => ({
      title: 'All caught up',
      text: listName === null ? 'Nothing left to do.' : `Nothing left to do in ${listName}.`,
    }),
    emptyList: (listName) => ({
      title: `Nothing in ${listName}`,
      text: 'Add a task to this list from the field above.',
    }),
  },
};
