import { describe, expect, it } from 'vitest';
import { logoMark, mountLogos } from './logo';

describe('logoMark', () => {
  it('is a decorative inline svg that follows the text colour', () => {
    const markup = logoMark();

    expect(markup).toMatch(/^<svg /);
    expect(markup).toContain('class="logo__mark"');
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('stroke="currentColor"');
    expect(markup).not.toContain('role="img"');
  });
});

describe('mountLogos', () => {
  it('replaces every placeholder with the mark', () => {
    document.body.innerHTML =
      '<h1 class="logo"><span data-logo-mark></span><span class="logo__name">Daylist</span></h1>';

    mountLogos();

    expect(document.querySelector('[data-logo-mark]')).toBeNull();
    expect(document.querySelectorAll('svg.logo__mark')).toHaveLength(1);
    expect(document.querySelector('.logo__name')?.textContent).toBe('Daylist');
  });
});
