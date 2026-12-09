export const categories = ['personal', 'work', 'study', 'health'] as const;

export type Category = (typeof categories)[number];

export const categoryLabels: Readonly<Record<Category, string>> = {
  personal: 'Personal',
  work: 'Work',
  study: 'Study',
  health: 'Health',
};

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (categories as readonly string[]).includes(value);
}
