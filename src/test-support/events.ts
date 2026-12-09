export function click(element: Element | null): void {
  if (!(element instanceof HTMLElement)) {
    throw new Error('Cannot click: element is missing');
  }
  element.click();
}

export function typeInto(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

export function press(
  target: EventTarget,
  key: string,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

export function submit(form: Element | null): void {
  if (form === null) {
    throw new Error('Cannot submit: form is missing');
  }
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

export function leave(element: Element): void {
  element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}
