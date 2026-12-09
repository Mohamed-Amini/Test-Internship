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
  ])('at %i o\u2019clock says %s', (hour, expected) => {
    expect(greeting(hour)).toBe(expected);
  });
});

describe('progress copy', () => {
  it('describes an empty list', () => {
    expect(subtitle(summary(0, 0))).toBe('Nothing planned yet.');
    expect(progressHeadline(summary(0, 0))).toBe('No tasks yet');
    expect(progressNote(summary(0, 0))).toBe('Add one to begin');
  });

  it('counts what is left with correct plurals', () => {
    expect(subtitle(summary(0, 1))).toBe('1 thing to go.');
    expect(subtitle(summary(1, 4))).toBe('3 things to go.');
  });

  it('celebrates when everything is done', () => {
    expect(subtitle(summary(3, 3))).toBe('All done for today.');
    expect(progressNote(summary(3, 3))).toBe('Nicely done');
  });

  it('encourages according to progress', () => {
    expect(progressHeadline(summary(2, 5))).toBe('2 of 5 done');
    expect(progressNote(summary(1, 5))).toBe('Just getting started');
    expect(progressNote(summary(3, 5))).toBe('More than halfway');
  });
});

describe('listHeading', () => {
  it('names the list, the status and the count', () => {
    expect(listHeading(defaultFilter, 5)).toBe('All tasks \u00b7 5');
    expect(listHeading({ ...defaultFilter, category: 'work', status: 'done' }, 2)).toBe(
      'Work \u00b7 Completed \u00b7 2',
    );
    expect(listHeading({ ...defaultFilter, status: 'active' }, 0)).toBe(
      'All tasks \u00b7 Active \u00b7 0',
    );
  });
});

describe('emptyState', () => {
  it('invites the first task on a fresh page', () => {
    expect(emptyState(defaultFilter, 0).title).toBe('A fresh page');
  });

  it('explains a search with no results and quotes the query', () => {
    const state = emptyState({ ...defaultFilter, query: ' zebra ' }, 4);
    expect(state.title).toBe('No matches');
    expect(state.text).toContain('\u201czebra\u201d');
  });

  it('puts the search message before the other cases', () => {
    expect(emptyState({ ...defaultFilter, query: 'x' }, 0).title).toBe('No matches');
  });

  it('explains empty status views', () => {
    expect(emptyState({ ...defaultFilter, status: 'done' }, 3).title).toBe('Nothing finished yet');
    expect(emptyState({ ...defaultFilter, status: 'active', category: 'study' }, 3).text).toBe(
      'Nothing left to do in Study.',
    );
  });

  it('names an empty list', () => {
    expect(emptyState({ ...defaultFilter, category: 'health' }, 3).title).toBe('Nothing in Health');
  });
});
