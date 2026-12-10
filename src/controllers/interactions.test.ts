import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { click, leave, press, submit, typeInto } from '../test-support/events';
import { mountPage, type Page } from '../test-support/page';

let page: Page | undefined;

function mount(): Page {
  page = mountPage();
  return page;
}

function seeded(): Page {
  const mounted = mount();
  mounted.tasks.add('Book a dentist', 'health');
  mounted.tasks.add('Finish the report', 'study');
  mounted.tasks.add('Reply to the recruiter', 'work');
  mounted.tasks.add('Call grandma', 'personal');
  return mounted;
}

function node(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);
  if (found === null) {
    throw new Error(`Missing ${selector}`);
  }
  return found;
}

function input(selector: string): HTMLInputElement {
  const found = node(selector);
  if (!(found instanceof HTMLInputElement)) {
    throw new Error(`${selector} is not an input`);
  }
  return found;
}

const all = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(selector),
];
const titles = (): string[] => all('.task__title').map((title) => title.textContent);
const text = (selector: string): string => node(selector).textContent.trim();
const nav = (list: string): HTMLElement => node(`[data-list="${list}"]`);
const status = (value: string): HTMLElement => node(`[data-status="${value}"]`);
const rowOf = (title: string): HTMLElement => {
  const row = all('.task').find(
    (candidate) => candidate.querySelector('.task__title')?.textContent === title,
  );
  if (row === undefined) {
    throw new Error(`No row for ${title}`);
  }
  return row;
};
const part = (row: HTMLElement, selector: string): HTMLElement => {
  const found = row.querySelector<HTMLElement>(selector);
  if (found === null) {
    throw new Error(`Missing ${selector}`);
  }
  return found;
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  page?.dispose();
  page = undefined;
});

describe('lists, status and search', () => {
  it('shows one list when it is picked in the sidebar and selects it in the composer', () => {
    seeded();

    click(nav('work'));

    expect(titles()).toEqual(['Reply to the recruiter']);
    expect(text('.board__list-title')).toBe('Work · 1');
    expect(nav('work').getAttribute('aria-pressed')).toBe('true');
    expect(input('.chip__input[value="work"]').checked).toBe(true);

    click(nav('all'));
    expect(titles()).toHaveLength(4);
  });

  it('filters by status and shows counts for the chosen list', () => {
    const { tasks } = seeded();
    tasks.toggle('id-1');

    click(status('done'));
    expect(titles()).toEqual(['Book a dentist']);
    expect(status('done').getAttribute('aria-pressed')).toBe('true');

    click(status('active'));
    expect(titles()).toHaveLength(3);
    expect(text('.board__list-title')).toBe('All tasks · Active · 3');
  });

  it('searches while typing and clears with the field', () => {
    seeded();

    typeInto(input('.search__input'), 'RE');
    expect(titles()).toEqual(['Reply to the recruiter', 'Finish the report']);

    typeInto(input('.search__input'), '');
    expect(titles()).toHaveLength(4);
  });

  it('combines list, status and search', () => {
    const { tasks } = seeded();
    tasks.add('Report bug', 'work');

    click(nav('work'));
    typeInto(input('.search__input'), 'report');

    expect(titles()).toEqual(['Report bug']);
  });
});

describe('adding tasks', () => {
  it('asks for a title when the field is empty', () => {
    const { tasks } = mount();

    submit(node('.composer'));

    expect(text('.board__error')).toBe('Write a task first');
    expect(tasks.store.get().tasks).toHaveLength(0);
    expect(document.activeElement).toBe(node('.composer__input'));
  });

  it('adds a task to the chosen list, clears the field and keeps focus there', () => {
    const { tasks } = mount();

    input('.chip__input[value="study"]').checked = true;
    typeInto(input('.composer__input'), '  Read chapter 4  ');
    submit(node('.composer'));

    expect(tasks.store.get().tasks[0]).toMatchObject({
      title: 'Read chapter 4',
      category: 'study',
    });
    expect(titles()).toEqual(['Read chapter 4']);
    expect(input('.composer__input').value).toBe('');
    expect(document.activeElement).toBe(node('.composer__input'));
    expect(text('.board__error')).toBe('');
  });

  it('clears the error as soon as the user types', () => {
    mount();
    submit(node('.composer'));
    expect(text('.board__error')).not.toBe('');

    typeInto(input('.composer__input'), 'a');

    expect(text('.board__error')).toBe('');
  });

  it('shows the new task even if the current view would hide it', () => {
    const { filter } = seeded();
    click(status('done'));
    typeInto(input('.search__input'), 'recruiter');
    click(nav('work'));

    input('.chip__input[value="personal"]').checked = true;
    typeInto(input('.composer__input'), 'Water the plants');
    submit(node('.composer'));

    expect(filter.get()).toEqual({ status: 'all', category: 'all', query: '' });
    expect(input('.search__input').value).toBe('');
    expect(titles()[0]).toBe('Water the plants');
  });

  it('leaves the view alone when the new task already fits', () => {
    const { filter } = seeded();
    click(nav('work'));
    typeInto(input('.composer__input'), 'Send invoice');
    submit(node('.composer'));

    expect(filter.get().category).toBe('work');
    expect(titles()[0]).toBe('Send invoice');
  });

  it('keeps focus in the title field when a list is picked with the mouse', () => {
    mount();
    const title = input('.composer__input');
    title.focus();

    const onChip = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    node('.chip.category--health .chip__face').dispatchEvent(onChip);
    const onField = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    title.dispatchEvent(onField);
    const onButton = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    node('.composer button[type="submit"]').dispatchEvent(onButton);

    expect(onChip.defaultPrevented).toBe(true);
    expect(onField.defaultPrevented).toBe(false);
    expect(onButton.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(title);
  });

  it('adds the task when Enter is pressed on a focused list choice', () => {
    const { tasks } = mount();
    const radio = input('.chip__input[value="health"]');

    typeInto(input('.composer__input'), 'Evening walk');
    radio.checked = true;
    radio.focus();
    const event = press(radio, 'Enter');

    expect(event.defaultPrevented).toBe(true);
    expect(tasks.store.get().tasks[0]).toMatchObject({ title: 'Evening walk', category: 'health' });
    expect(document.activeElement).toBe(node('.composer__input'));
  });

  it('closes and empties the form with Escape or Cancel', () => {
    mount();
    const field = input('.composer__input');

    field.focus();
    typeInto(field, 'half written');
    press(field, 'Escape');
    expect(field.value).toBe('');
    expect(document.activeElement).not.toBe(field);

    field.focus();
    typeInto(field, 'again');
    const cancel = node('.composer button[type="reset"]');
    cancel.focus();
    const reset = new Event('reset', { bubbles: true, cancelable: true });
    cancel.dispatchEvent(reset);
    expect(reset.defaultPrevented).toBe(true);
    expect(field.value).toBe('');
  });
});

describe('completing tasks', () => {
  it('checks a task off and back on', () => {
    const { tasks } = seeded();

    click(part(rowOf('Call grandma'), '.task__check'));
    expect(tasks.store.get().tasks[0]?.done).toBe(true);
    expect(rowOf('Call grandma').classList.contains('task--done')).toBe(true);
    expect(text('.board__subtitle')).toBe('3 things to go.');

    click(part(rowOf('Call grandma'), '.task__check'));
    expect(tasks.store.get().tasks[0]?.done).toBe(false);
  });

  it('keeps keyboard focus on the checkbox after it is toggled', () => {
    seeded();

    const box = part(rowOf('Finish the report'), '.task__check');
    box.focus();
    click(box);

    const after = part(rowOf('Finish the report'), '.task__check');
    expect(document.activeElement).toBe(after);
  });

  it('leaves the other rows untouched when one changes', () => {
    seeded();
    const untouched = rowOf('Book a dentist');

    click(part(rowOf('Call grandma'), '.task__check'));

    expect(rowOf('Book a dentist')).toBe(untouched);
  });

  it('marks the up-next task done and moves on to the next one', () => {
    const { tasks } = seeded();
    expect(text('.next__title')).toBe('Call grandma');

    click(node('[data-action="complete-next"]'));

    expect(tasks.store.get().tasks[0]?.done).toBe(true);
    expect(text('.next__title')).toBe('Reply to the recruiter');
  });

  it('keeps focus on the up-next button so tasks can be finished in a row', () => {
    seeded();
    const button = node('[data-action="complete-next"]');
    button.focus();

    click(button);

    expect(document.activeElement).toBe(node('[data-action="complete-next"]'));
  });
});

describe('renaming tasks', () => {
  function startEdit(title: string): HTMLInputElement {
    click(part(rowOf(title), '.task__title'));
    return input('.task__edit');
  }

  it('turns the title into a focused field holding the current text', () => {
    seeded();

    const field = startEdit('Call grandma');

    expect(field.value).toBe('Call grandma');
    expect(document.activeElement).toBe(field);
    expect(field.getAttribute('aria-label')).toBe('Task name');
  });

  it('saves on Enter and returns focus to the title', () => {
    const { tasks } = seeded();
    const field = startEdit('Call grandma');

    field.value = '  Call grandma on Sunday ';
    press(field, 'Enter');

    expect(tasks.store.get().tasks[0]?.title).toBe('Call grandma on Sunday');
    expect(document.querySelector('.task__edit')).toBeNull();
    expect(document.activeElement).toBe(part(rowOf('Call grandma on Sunday'), '.task__title'));
  });

  it('discards the change on Escape', () => {
    const { tasks } = seeded();
    const field = startEdit('Call grandma');

    field.value = 'Something else';
    press(field, 'Escape');

    expect(tasks.store.get().tasks[0]?.title).toBe('Call grandma');
    expect(document.querySelector('.task__edit')).toBeNull();
    expect(document.activeElement).toBe(part(rowOf('Call grandma'), '.task__title'));
  });

  it('saves when the field loses focus', () => {
    const { tasks } = seeded();
    const field = startEdit('Call grandma');

    field.value = 'Call grandpa';
    leave(field);

    expect(tasks.store.get().tasks[0]?.title).toBe('Call grandpa');
    expect(document.querySelector('.task__edit')).toBeNull();
  });

  it('keeps the old title when the new one is empty', () => {
    const { tasks } = seeded();
    const field = startEdit('Call grandma');

    field.value = '   ';
    press(field, 'Enter');

    expect(tasks.store.get().tasks[0]?.title).toBe('Call grandma');
  });

  it('saves only once when Enter is followed by a blur', () => {
    const { tasks } = seeded();
    const field = startEdit('Call grandma');

    field.value = 'Renamed';
    press(field, 'Enter');
    leave(field);

    expect(tasks.store.get().tasks.map((task) => task.title)).toContain('Renamed');
    expect(tasks.store.get().tasks.filter((task) => task.title === 'Renamed')).toHaveLength(1);
  });

  it('lets a click on another row go through while one is being edited', () => {
    const { tasks } = seeded();
    const field = startEdit('Call grandma');
    const otherBox = part(rowOf('Book a dentist'), '.task__check');

    field.value = 'Call grandma later';
    leave(field);
    click(otherBox);

    expect(tasks.store.get().tasks.find((task) => task.title === 'Book a dentist')?.done).toBe(
      true,
    );
    expect(tasks.store.get().tasks[0]?.title).toBe('Call grandma later');
  });
});

describe('deleting tasks and undo', () => {
  it('removes the row and offers an undo that restores the same place', () => {
    const { tasks } = seeded();

    click(part(rowOf('Finish the report'), '.task__delete'));
    expect(titles()).toEqual(['Call grandma', 'Reply to the recruiter', 'Book a dentist']);
    expect(node('.toast').classList.contains('toast--visible')).toBe(true);

    click(node('[data-action="undo"]'));
    expect(titles()).toEqual([
      'Call grandma',
      'Reply to the recruiter',
      'Finish the report',
      'Book a dentist',
    ]);
    expect(tasks.store.get().undo).toBeNull();
  });

  it('moves focus to the next row so keyboard users are not lost', () => {
    seeded();

    click(part(rowOf('Reply to the recruiter'), '.task__delete'));

    expect(document.activeElement).toBe(part(rowOf('Finish the report'), '.task__check'));
  });

  it('moves focus to the previous row when the last one is deleted', () => {
    seeded();

    click(part(rowOf('Book a dentist'), '.task__delete'));

    expect(document.activeElement).toBe(part(rowOf('Finish the report'), '.task__check'));
  });

  it('moves focus to the undo button when the list becomes empty', () => {
    const { tasks } = mount();
    tasks.add('Only task', 'work');

    click(part(rowOf('Only task'), '.task__delete'));

    expect(text('.empty__title')).toBe('A fresh page');
    expect(document.activeElement).toBe(node('[data-action="undo"]'));
  });

  it('persists a delete, so a reload does not bring the task back', () => {
    const { tasks } = seeded();

    click(part(rowOf('Call grandma'), '.task__delete'));

    const stored = JSON.parse(localStorage.getItem('daylist:tasks') ?? '{}') as {
      tasks: { title: string }[];
    };
    expect(stored.tasks.map((task) => task.title)).not.toContain('Call grandma');
    expect(tasks.store.get().tasks).toHaveLength(3);
  });
});

describe('keyboard shortcuts', () => {
  it('focuses the composer when / is pressed', () => {
    mount();

    const event = press(document.body, '/');

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(node('.composer__input'));
  });

  it('does not steal / while typing in another field', () => {
    mount();
    const search = input('.search__input');
    search.focus();

    const event = press(search, '/');

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(search);
  });

  it('undoes a delete with Ctrl+Z or Cmd+Z', () => {
    const { tasks } = seeded();

    click(part(rowOf('Call grandma'), '.task__delete'));
    expect(tasks.store.get().tasks).toHaveLength(3);
    press(document.body, 'z', { ctrlKey: true });
    expect(tasks.store.get().tasks).toHaveLength(4);

    click(part(rowOf('Call grandma'), '.task__delete'));
    press(document.body, 'Z', { metaKey: true });
    expect(tasks.store.get().tasks).toHaveLength(4);

    click(part(rowOf('Book a dentist'), '.task__delete'));
    expect(tasks.store.get().tasks).toHaveLength(3);
    press(document.body, 'я', { ctrlKey: true, code: 'KeyZ' });
    expect(tasks.store.get().tasks).toHaveLength(4);
  });

  it('leaves Ctrl+Z to the browser when there is nothing to undo or while typing', () => {
    const { tasks } = seeded();

    expect(press(document.body, 'z', { ctrlKey: true }).defaultPrevented).toBe(false);

    click(part(rowOf('Call grandma'), '.task__delete'));
    const search = input('.search__input');
    search.focus();
    expect(press(search, 'z', { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(tasks.store.get().tasks).toHaveLength(3);
  });
});

describe('cleanup', () => {
  it('stops reacting once the page is disposed', () => {
    const { tasks, dispose } = seeded();
    dispose();

    click(nav('work'));
    press(document.body, '/');

    expect(titles()).toHaveLength(4);
    expect(document.activeElement).not.toBe(node('.composer__input'));
    expect(tasks.store.get().tasks).toHaveLength(4);
  });
});

describe('language switch', () => {
  it('toggles between English and Russian and updates task rows and static copy', () => {
    const { locale } = seeded();

    expect(locale.get()).toBe('en');
    expect(text('[data-action="toggle-locale"]')).toBe('RU');

    click(node('[data-action="toggle-locale"]'));

    expect(locale.get()).toBe('ru');
    expect(document.documentElement.lang).toBe('ru');
    expect(text('.board__title')).toBe('Доброе утро');
    expect(text('[data-action="toggle-locale"]')).toBe('EN');
    expect(part(rowOf('Reply to the recruiter'), '.task__meta').textContent).toContain('Работа');

    click(node('[data-action="toggle-locale"]'));

    expect(locale.get()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(text('.board__title')).toBe('Good morning');
    expect(part(rowOf('Reply to the recruiter'), '.task__meta').textContent).toContain('Work');
  });

  it('moves focus to the active filter on Esc and restores focus on Undo', () => {
    seeded();

    const composerInput = input('.composer__input');
    composerInput.focus();
    press(composerInput, 'Escape');
    expect(document.activeElement).toBe(status('all'));

    click(part(rowOf('Call grandma'), '.task__delete'));
    click(node('[data-action="undo"]'));
    expect(document.activeElement).toBe(part(rowOf('Call grandma'), '.task__check'));
  });
});
