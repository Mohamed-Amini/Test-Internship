import { resolve } from 'node:path';
import { compile, compileString } from 'sass';
import { beforeAll, describe, expect, it } from 'vitest';

const stylesDir = resolve(import.meta.dirname);

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1);
  const [r = 0, g = 0, b = 0] = [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

describe('compiled styles', () => {
  let css = '';
  const vars = new Map<string, string>();

  beforeAll(() => {
    css = compile(resolve(stylesDir, 'main.scss')).css;
    for (const match of css.matchAll(/(--[a-z0-9-]+):\s*([^;}]+);/g)) {
      const [, name, value] = match;
      if (name && value) {
        vars.set(name, value.trim());
      }
    }
  });

  const color = (name: string): string => {
    const value = vars.get(name);
    if (!value) {
      throw new Error(`Missing custom property ${name}`);
    }
    return value;
  };

  it('exposes every category colour and icon shade as custom properties', () => {
    for (const category of ['personal', 'work', 'study', 'health']) {
      expect(vars.has(`--category-${category}`)).toBe(true);
      expect(vars.has(`--category-${category}-icon`)).toBe(true);
    }
  });

  it('emits the BEM classes of the surface and logo blocks', () => {
    for (const selector of [
      '.surface',
      '.surface--summary',
      '.surface--row',
      '.logo__mark',
      '.logo__name',
      '.nav__item',
      '.task__check',
      '.composer__more',
      '.category--work',
    ]) {
      expect(css).toContain(selector);
    }
  });

  it('keeps body text readable on the canvas', () => {
    const canvas = color('--color-canvas');

    expect(contrast(color('--color-ink'), canvas)).toBeGreaterThanOrEqual(7);
    expect(contrast(color('--color-ink-soft'), canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color('--color-ink-muted'), canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color('--color-danger'), canvas)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps text on actions, selections and the toast readable', () => {
    expect(contrast(color('--color-on-action'), color('--color-action'))).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      contrast(color('--color-on-action'), color('--color-action-hover')),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(color('--color-selected-ink'), color('--color-coral-tint')),
    ).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color('--color-on-toast'), color('--color-toast'))).toBeGreaterThanOrEqual(7);
  });

  it('keeps the checkbox outline and its tick visible', () => {
    expect(contrast(color('--color-check-edge'), color('--color-canvas'))).toBeGreaterThanOrEqual(
      3,
    );
    expect(contrast(color('--color-on-coral'), color('--color-coral'))).toBeGreaterThanOrEqual(3);
  });

  it('keeps category icons distinguishable on the canvas', () => {
    for (const category of ['personal', 'work', 'study', 'health']) {
      const ratio = contrast(color(`--category-${category}-icon`), color('--color-canvas'));
      expect(ratio, category).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('token functions', () => {
  it('fails loudly on an unknown token', () => {
    expect(() =>
      compileString("@use 'abstracts' as a; .x { color: a.palette('nope'); }", {
        loadPaths: [stylesDir],
      }),
    ).toThrow(/Unknown token "nope"/);
  });
});
