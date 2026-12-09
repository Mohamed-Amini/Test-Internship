import markSource from '../assets/logo/mark.svg?raw';

export function logoMark(className = 'logo__mark'): string {
  return markSource
    .trim()
    .replace(
      ' role="img" aria-label="Daylist"',
      ` class="${className}" aria-hidden="true" focusable="false"`,
    );
}

export function mountLogos(root: ParentNode = document): void {
  for (const placeholder of root.querySelectorAll('[data-logo-mark]')) {
    placeholder.outerHTML = logoMark();
  }
}
