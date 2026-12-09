import { describe, expect, it } from 'vitest';
import { icon, iconNames, mountIcons } from './icons';

describe('icon', () => {
  it('registers every icon', () => {
    expect(iconNames).toHaveLength(13);
  });

  it.each(iconNames)('renders %s as a decorative inline svg', (name) => {
    const markup = icon(name);

    expect(markup).toMatch(/^<svg class="icon" aria-hidden="true" focusable="false" /);
    expect(markup).toContain('viewBox="0 0 24 24"');
    expect(markup).not.toContain('<script');
    expect(markup).not.toContain('<title');
  });

  it('applies a custom class name', () => {
    expect(icon('check', 'tab-bar__icon')).toContain('class="tab-bar__icon"');
  });
});

describe('mountIcons', () => {
  it('replaces placeholders with icons carrying their classes', () => {
    document.body.innerHTML = '<span data-icon="search" data-icon-class="search__icon"></span>';

    mountIcons();

    expect(document.querySelector('[data-icon]')).toBeNull();
    expect(document.querySelector('svg')?.getAttribute('class')).toBe('icon search__icon');
  });

  it('fails loudly on an unknown icon name', () => {
    document.body.innerHTML = '<span data-icon="nope"></span>';

    expect(() => {
      mountIcons();
    }).toThrow(/Unknown icon "nope"/);
  });
});
