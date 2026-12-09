import { defaultLocale, type Locale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import { el } from '../ui/dom';

const radius = 27;
const circumference = 2 * Math.PI * radius;

const markup = `<svg class="ring__svg" viewBox="0 0 68 68" aria-hidden="true" focusable="false"><circle class="ring__track" cx="34" cy="34" r="${String(radius)}"/><circle class="ring__value" cx="34" cy="34" r="${String(radius)}" transform="rotate(-90 34 34)" stroke-dasharray="${circumference.toFixed(2)}"/></svg>`;

export interface Ring {
  readonly element: HTMLElement;
  update: (percent: number, locale?: Locale) => void;
}

export function createRing(modifier?: 'small'): Ring {
  const element = el('div', {
    className: modifier === undefined ? 'ring' : `ring ring--${modifier}`,
    attrs: { role: 'img' },
  });
  element.innerHTML = markup;

  const label = el('span', { className: 'ring__label', attrs: { 'aria-hidden': 'true' } });
  element.append(label);

  const value = element.querySelector<SVGCircleElement>('.ring__value');
  if (value === null) {
    throw new Error('Ring markup is missing its value circle');
  }

  return {
    element,
    update(percent, locale = defaultLocale) {
      value.style.strokeDashoffset = (circumference * (1 - percent / 100)).toFixed(2);
      label.textContent = `${String(percent)}%`;
      element.setAttribute('aria-label', messages[locale].ringAria(percent));
    },
  };
}
