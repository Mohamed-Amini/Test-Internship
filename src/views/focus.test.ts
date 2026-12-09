import { beforeEach, describe, expect, it } from 'vitest';
import { captureFocus } from './focus';

const rows = (id: string): string =>
  `<ul><li class="task" data-id='${id}'><input class="task__check" type="checkbox"><button class="task__title" type="button">x</button></li></ul><button class="plain" type="button">p</button>`;

function setup(id: string): HTMLElement {
  document.body.innerHTML = '<div class="app"></div>';
  const app = document.querySelector<HTMLElement>('.app');
  if (app === null) {
    throw new Error('missing app');
  }
  app.innerHTML = rows(id);
  return app;
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('captureFocus', () => {
  it('puts focus back on the same control of the same task after a re-render', () => {
    const app = setup('abc');
    app.querySelector<HTMLElement>('.task__title')?.focus();

    const restore = captureFocus(app);
    app.innerHTML = rows('abc');
    expect(document.activeElement).toBe(document.body);
    restore();

    expect(document.activeElement).toBe(app.querySelector('.task__title'));
  });

  it('copes with quotes in ids', () => {
    const app = setup('a"b');
    app.querySelector<HTMLElement>('.task__check')?.focus();

    const restore = captureFocus(app);
    app.innerHTML = rows('a"b');
    restore();

    expect(document.activeElement).toBe(app.querySelector('.task__check'));
  });

  it('does nothing when focus was outside the tracked controls', () => {
    const app = setup('abc');
    app.querySelector<HTMLElement>('.plain')?.focus();

    const restore = captureFocus(app);
    app.innerHTML = rows('abc');
    restore();

    expect(document.activeElement).toBe(document.body);
  });

  it('does nothing when the task disappeared', () => {
    const app = setup('abc');
    app.querySelector<HTMLElement>('.task__check')?.focus();

    const restore = captureFocus(app);
    app.innerHTML = rows('other');
    restore();

    expect(document.activeElement).toBe(document.body);
  });
});
