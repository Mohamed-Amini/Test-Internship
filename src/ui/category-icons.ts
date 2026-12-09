import type { Category } from '../domain/category';
import type { IconName } from './icons';

export const categoryIcons: Readonly<Record<Category, IconName>> = {
  personal: 'user-filled',
  work: 'briefcase-filled',
  study: 'book-filled',
  health: 'heart-filled',
};
