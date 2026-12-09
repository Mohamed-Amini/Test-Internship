import bookFilled from '../assets/icons/book-filled.svg?raw';
import briefcaseFilled from '../assets/icons/briefcase-filled.svg?raw';
import check from '../assets/icons/check.svg?raw';
import circleCheck from '../assets/icons/circle-check.svg?raw';
import circleCheckFilled from '../assets/icons/circle-check-filled.svg?raw';
import confetti from '../assets/icons/confetti.svg?raw';
import heartFilled from '../assets/icons/heart-filled.svg?raw';
import listCheck from '../assets/icons/list-check.svg?raw';
import plus from '../assets/icons/plus.svg?raw';
import search from '../assets/icons/search.svg?raw';
import sun from '../assets/icons/sun.svg?raw';
import trash from '../assets/icons/trash.svg?raw';
import userFilled from '../assets/icons/user-filled.svg?raw';

const registry = {
  'book-filled': bookFilled,
  'briefcase-filled': briefcaseFilled,
  check,
  'circle-check': circleCheck,
  'circle-check-filled': circleCheckFilled,
  confetti,
  'heart-filled': heartFilled,
  'list-check': listCheck,
  plus,
  search,
  sun,
  trash,
  'user-filled': userFilled,
} as const;

export type IconName = keyof typeof registry;

export const iconNames = Object.keys(registry) as IconName[];

export function icon(name: IconName, className = 'icon'): string {
  return registry[name].replace(
    '<svg ',
    `<svg class="${className}" aria-hidden="true" focusable="false" `,
  );
}

function isIconName(value: string | undefined): value is IconName {
  return value !== undefined && (iconNames as readonly string[]).includes(value);
}

export function mountIcons(root: ParentNode = document): void {
  for (const placeholder of root.querySelectorAll<HTMLElement>('[data-icon]')) {
    const name = placeholder.dataset.icon;
    if (!isIconName(name)) {
      throw new Error(`Unknown icon "${String(name)}"`);
    }
    placeholder.outerHTML = icon(name, `icon ${placeholder.dataset.iconClass ?? ''}`.trim());
  }
}
