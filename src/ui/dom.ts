import { icon, type IconName } from './icons';

export type Child = Node | string;

export interface ElementOptions {
  readonly className?: string;
  readonly attrs?: Readonly<Record<string, string>>;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions = {},
  ...children: readonly Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);

  if (options.className !== undefined) {
    node.className = options.className;
  }
  for (const [name, value] of Object.entries(options.attrs ?? {})) {
    node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

export function classNames(...parts: readonly (string | false)[]): string {
  return parts.filter((part): part is string => part !== false && part !== '').join(' ');
}

export function iconNode(name: IconName, className = 'icon'): Element {
  const template = document.createElement('template');
  template.innerHTML = icon(name, className);

  const node = template.content.firstElementChild;
  if (node === null) {
    throw new Error(`Icon "${name}" did not render`);
  }
  return node;
}

export function slot(root: ParentNode, name: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
  if (node === null) {
    throw new Error(`Missing slot "${name}"`);
  }
  return node;
}

export function findByData(
  root: ParentNode,
  selector: string,
  attribute: string,
  value: string,
): HTMLElement | null {
  for (const node of root.querySelectorAll<HTMLElement>(selector)) {
    if (node.getAttribute(attribute) === value) {
      return node;
    }
  }
  return null;
}

export function findTaskRow(root: ParentNode, id: string): HTMLElement | null {
  return findByData(root, '.task', 'data-id', id);
}
