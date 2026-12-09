import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defaultFilter } from '../domain/selectors';
import { maxTitleLength } from '../domain/task';
import { mountPage, type Page } from '../test-support/page';

let current: Page | undefined;

function mount(now?: Date): Page {
  current = mountPage(now);
  return current;
}

const text = (selector: string): string =>
  document.querySelector(selector)?.textContent.trim() ?? '';
const all = (selector: string): Element[] => [...document.querySelectorAll(selector)];
const titles = (): string[] => all('.task__title').map((node) => node.textContent);

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  current?.dispose();
  current = undefined;
});

describe('page skeleton', () => {
  it('uses landmarks and one h1', () => {
    mount();

    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(document.querySelectorAll('aside')).toHaveLength(2);
    expect(document.querySelectorAll('nav')).toHaveLength(1);
    expect(document.querySelectorAll('search')).toHaveLength(1);
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('form')?.querySelector('fieldset legend')).not.toBeNull();
  });

  it('keeps the input limits in step with the domain', () => {
    mount();

    expect(document.querySelector('.composer__input')?.getAttribute('maxlength')).toBe(
      String(maxTitleLength),
    );
  });

  it('mounts every logo and icon placeholder', () => {
    mount();

    expect(document.querySelector('[data-logo-mark]')).toBeNull();
    expect(document.querySelector('[data-icon]')).toBeNull();
    expect(document.querySelectorAll('svg.logo__mark')).toHaveLength(2);
  });
});

describe('header', () => {
  it('shows the date and a greeting for the time of day', () => {
    mount(new Date(2026, 11, 10, 9, 30));

    expect(text('.board__title')).toBe('Good morning');
    expect(text('.board__date')).toContain('10 December');
    expect(document.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-10');
  });

  it('greets in the evening', () => {
    mount(new Date(2026, 11, 10, 20, 0));
    expect(text('.board__title')).toBe('Good evening');
  });
});

describe('with no tasks', () => {
  it('shows the empty state and zero progress', () => {
    mount();

    expect(text('.empty__title')).toBe('A fresh page');
    expect(text('.board__subtitle')).toBe('Nothing planned yet.');
    expect(text('.board__list-title')).toBe('All tasks · 0');
    expect(text('.next__empty')).toBe('Nothing planned yet.');
    expect(
      all('.ring').every((ring) => ring.getAttribute('aria-label') === '0% of tasks done'),
    ).toBe(true);
  });

  it('offers every list in the sidebar and the composer', () => {
    mount();

    expect(all('.nav__item').map((item) => item.getAttribute('data-list'))).toEqual([
      'all',
      'personal',
      'work',
      'study',
      'health',
    ]);
    expect(all('.chip__input').map((input) => input.getAttribute('value'))).toEqual([
      'personal',
      'work',
      'study',
      'health',
    ]);
    expect(document.querySelectorAll('.chip__input:checked')).toHaveLength(1);
  });
});

describe('with tasks', () => {
  function withTasks(): Page {
    const harness = mount();
    harness.tasks.add('Book a dentist', 'health');
    harness.tasks.add('Finish the report', 'study');
    harness.tasks.add('Reply to the recruiter', 'work');
    harness.tasks.toggle('id-1');
    return harness;
  }

  it('renders one list item per task with accessible controls', () => {
    withTasks();

    expect(titles()).toEqual(['Reply to the recruiter', 'Finish the report', 'Book a dentist']);
    expect(all('.task__check').map((box) => box.getAttribute('aria-label'))).toEqual(titles());
    expect(all('.task__check').map((box) => (box as HTMLInputElement).checked)).toEqual([
      false,
      false,
      true,
    ]);
    expect(document.querySelector('.task--done .task__title')?.textContent).toBe('Book a dentist');
    expect(document.querySelector('.task__delete')?.getAttribute('aria-label')).toBe(
      'Delete task: Reply to the recruiter',
    );
  });

  it('tags each row with its category', () => {
    withTasks();

    expect(all('.task').map((row) => row.classList.contains('category--work'))).toEqual([
      true,
      false,
      false,
    ]);
    expect(all('.task__meta').map((meta) => meta.textContent)).toEqual(['Work', 'Study', 'Health']);
  });

  it('updates progress, counts and the heading', () => {
    withTasks();

    expect(text('.board__subtitle')).toBe('2 things to go.');
    expect(text('.progress__text')).toContain('1 of 3 done');
    expect(text('.board__list-title')).toBe('All tasks · 3');
    expect(
      all('.segmented__option').map(
        (option) => option.querySelector('.segmented__count')?.textContent,
      ),
    ).toEqual(['3', '2', '1']);
    expect(all('.ring')[0]?.getAttribute('aria-label')).toBe('33% of tasks done');
  });

  it('counts only unfinished tasks in the sidebar', () => {
    withTasks();

    const counts = all('.nav__count').map((count) => count.firstChild?.textContent);
    expect(counts).toEqual(['2', '0', '1', '1', '0']);
    expect(document.querySelectorAll('.nav__count--zero')).toHaveLength(2);
  });

  it('suggests the newest unfinished task as up next', () => {
    withTasks();

    expect(text('.next__title')).toBe('Reply to the recruiter');
    expect(document.querySelector('.next .button')?.getAttribute('aria-label')).toBe(
      'Mark done: Reply to the recruiter',
    );
  });

  it('follows the filter', () => {
    const { filter } = withTasks();

    filter.set({ status: 'done', category: 'all', query: '' });
    expect(titles()).toEqual(['Book a dentist']);
    expect(text('.board__list-title')).toBe('All tasks · Completed · 1');
    expect(document.querySelector('.segmented__option--active')?.getAttribute('data-status')).toBe(
      'done',
    );

    filter.set({ status: 'all', category: 'work', query: '' });
    expect(titles()).toEqual(['Reply to the recruiter']);
    expect(document.querySelector('.nav__item--active')?.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('.nav__item--active')?.getAttribute('data-list')).toBe('work');

    filter.set({ status: 'all', category: 'all', query: 'zebra' });
    expect(text('.empty__title')).toBe('No matches');
  });

  it('says so when nothing is left to do', () => {
    const { tasks } = withTasks();

    tasks.toggle('id-2');
    tasks.toggle('id-3');

    expect(text('.next__empty')).toBe('Nothing left. Enjoy the day.');
    expect(text('.board__subtitle')).toBe('All done for today.');
  });
});

describe('untrusted text', () => {
  it('renders task titles as plain text, never as markup', () => {
    const { tasks } = mount();

    tasks.add('<img src=x onerror=alert(1)>', 'work');

    expect(document.querySelector('.task img')).toBeNull();
    expect(titles()).toEqual(['<img src=x onerror=alert(1)>']);
    expect(document.querySelector('.task__check')?.getAttribute('aria-label')).toBe(
      '<img src=x onerror=alert(1)>',
    );
  });

  it('renders the search query as plain text in the empty state', () => {
    const { filter, tasks } = mount();
    tasks.add('Something', 'work');

    filter.set({ ...defaultFilter, query: '<b>bold</b>' });

    expect(document.querySelector('.empty b')).toBeNull();
    expect(text('.empty__text')).toContain('<b>bold</b>');
  });
});

describe('locale', () => {
  it('renders Russian copy when locale is ru', () => {
    current = mountPage(new Date(2026, 11, 10, 9, 30), 'ru');

    expect(document.documentElement.lang).toBe('ru');
    expect(text('.board__title')).toBe('Доброе утро');
    expect(text('[data-list="all"] .nav__label')).toBe('Все задачи');
    expect(text('[data-action="toggle-locale"]')).toBe('EN');
    expect(document.querySelector('.sidebar__nav')?.getAttribute('aria-label')).toBe(
      'Списки задач',
    );
    expect(document.querySelector('.segmented')?.getAttribute('aria-label')).toBe(
      'Показать задачи',
    );
    expect(document.querySelector('.insights')?.getAttribute('aria-label')).toBe('Обзор');
  });
});
