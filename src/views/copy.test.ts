import { describe, expect, it } from 'vitest';
import { defaultFilter, type Summary } from '../domain/selectors';
import {
  emptyState,
  greeting,
  listHeading,
  progressHeadline,
  progressNote,
  subtitle,
} from './copy';

const summary = (done: number, total: number): Summary => ({
  total,
  done,
  active: total - done,
  percent: total === 0 ? 0 : Math.round((done / total) * 100),
});

describe('greeting', () => {
  it.each([
    [0, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [17, 'Good afternoon'],
    [18, 'Good evening'],
    [23, 'Good evening'],
  ])('at %i o\u2019clock says %s in English', (hour, expected) => {
    expect(greeting(hour, 'en')).toBe(expected);
  });

  it('greets in Russian by default', () => {
    expect(greeting(9)).toBe('Доброе утро');
    expect(greeting(14)).toBe('Добрый день');
    expect(greeting(20)).toBe('Добрый вечер');
  });
});

describe('progress copy', () => {
  it('describes an empty list', () => {
    expect(subtitle(summary(0, 0), 'en')).toBe('Nothing planned yet.');
    expect(progressHeadline(summary(0, 0), 'en')).toBe('No tasks yet');
    expect(progressNote(summary(0, 0), 'en')).toBe('Add one to begin');
    expect(subtitle(summary(0, 0), 'ru')).toBe('Пока ничего не запланировано.');
    expect(progressHeadline(summary(0, 0), 'ru')).toBe('Задач пока нет');
  });

  it('counts what is left with correct plurals in English and Russian', () => {
    expect(subtitle(summary(0, 1), 'en')).toBe('1 thing to go.');
    expect(subtitle(summary(1, 4), 'en')).toBe('3 things to go.');
    expect(subtitle(summary(0, 1), 'ru')).toBe('Осталась 1 задача.');
    expect(subtitle(summary(0, 2), 'ru')).toBe('Осталось 2 задачи.');
    expect(subtitle(summary(0, 5), 'ru')).toBe('Осталось 5 задач.');
    expect(subtitle(summary(0, 11), 'ru')).toBe('Осталось 11 задач.');
  });

  it('celebrates when everything is done', () => {
    expect(subtitle(summary(3, 3), 'en')).toBe('All done for today.');
    expect(progressNote(summary(3, 3), 'en')).toBe('Nicely done');
    expect(subtitle(summary(3, 3), 'ru')).toBe('На сегодня всё готово.');
    expect(progressNote(summary(3, 3), 'ru')).toBe('Отличная работа');
  });

  it('encourages according to progress', () => {
    expect(progressHeadline(summary(2, 5), 'en')).toBe('2 of 5 done');
    expect(progressNote(summary(0, 5), 'en')).toBe('Not started yet');
    expect(progressNote(summary(1, 5), 'en')).toBe('Just getting started');
    expect(progressNote(summary(1, 2), 'en')).toBe('Halfway there');
    expect(progressNote(summary(3, 5), 'en')).toBe('More than halfway');
    expect(progressNote(summary(0, 5), 'ru')).toBe('Ещё не начато');
    expect(progressNote(summary(1, 2), 'ru')).toBe('Половина пути');
    expect(progressNote(summary(3, 5), 'ru')).toBe('Больше половины');
  });
});

describe('listHeading', () => {
  it('names the list, the status and the count', () => {
    expect(listHeading(defaultFilter, 5, 'en')).toBe('All tasks \u00b7 5');
    expect(listHeading({ ...defaultFilter, category: 'work', status: 'done' }, 2, 'en')).toBe(
      'Work \u00b7 Completed \u00b7 2',
    );
    expect(listHeading({ ...defaultFilter, status: 'active' }, 0, 'en')).toBe(
      'All tasks \u00b7 Active \u00b7 0',
    );
    expect(listHeading({ ...defaultFilter, category: 'work', status: 'done' }, 2, 'ru')).toBe(
      'Работа \u00b7 Выполненные \u00b7 2',
    );
  });
});

describe('emptyState', () => {
  it('invites the first task on a fresh page', () => {
    expect(emptyState(defaultFilter, 0, 'en').title).toBe('A fresh page');
    expect(emptyState(defaultFilter, 0, 'ru').title).toBe('Чистый лист');
  });

  it('explains a search with no results and quotes the query', () => {
    const state = emptyState({ ...defaultFilter, query: ' zebra ' }, 4, 'en');
    expect(state.title).toBe('No matches');
    expect(state.text).toContain('\u201czebra\u201d');
  });

  it('puts the search message before the other cases', () => {
    expect(emptyState({ ...defaultFilter, query: 'x' }, 0, 'en').title).toBe('No matches');
  });

  it('explains empty status views', () => {
    expect(emptyState({ ...defaultFilter, status: 'done' }, 3, 'en').title).toBe(
      'Nothing finished yet',
    );
    expect(
      emptyState({ ...defaultFilter, status: 'active', category: 'study' }, 3, 'en').text,
    ).toBe('Nothing left to do in Study.');
  });

  it('names an empty list', () => {
    expect(emptyState({ ...defaultFilter, category: 'health' }, 3, 'en').title).toBe(
      'Nothing in Health',
    );
  });
});
