import { afterEach, describe, expect, test, vi } from 'vitest';
import { handleDestinationKeys, type DestinationKeysOptions } from './destination-keys';

afterEach(() => document.body.replaceChildren());

/** A navigation of three destinations, the second a link, with the handler on its keys */
const setup = (axis: DestinationKeysOptions['axis'], dir = 'ltr', hidden = false) => {
  const nav = document.createElement('nav');
  nav.dir = dir;
  nav.innerHTML = `
    <button class="action">A</button>
    <a class="action" href="#b">B</a>
    <button class="action"${hidden ? ' hidden' : ''}>C</button>
    <button class="action">D</button>`;
  document.body.append(nav);
  nav.addEventListener('keydown', (event) =>
    handleDestinationKeys(event, { action: '.action', group: () => nav, axis }),
  );
  const [a, b, c, d] = nav.querySelectorAll<HTMLElement>('.action');
  return { nav, a: a!, b: b!, c: c!, d: d! };
};

const press = (target: Element, key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
};

describe('handleDestinationKeys', () => {
  test('vertical: down and up move between them, wrapping around; Home and End', () => {
    const { a, b, d } = setup('vertical');
    a.focus();
    press(a, 'ArrowDown');
    expect(document.activeElement).toBe(b);
    press(b, 'ArrowUp');
    press(a, 'ArrowUp');
    expect(document.activeElement).toBe(d);
    press(d, 'Home');
    expect(document.activeElement).toBe(a);
    press(a, 'End');
    expect(document.activeElement).toBe(d);
    // The other axis's arrows are left alone.
    expect(press(d, 'ArrowLeft').defaultPrevented).toBe(false);
  });

  test('horizontal: the arrows go the way the line goes, right to left too', () => {
    const ltr = setup('horizontal');
    ltr.a.focus();
    press(ltr.a, 'ArrowRight');
    expect(document.activeElement).toBe(ltr.b);
    expect(press(ltr.b, 'ArrowDown').defaultPrevented).toBe(false);
    document.body.replaceChildren();
    const rtl = setup('horizontal', 'rtl');
    rtl.a.focus();
    press(rtl.a, 'ArrowLeft');
    expect(document.activeElement).toBe(rtl.b);
  });

  test('a destination that doesn’t show is skipped', () => {
    const { b, d } = setup('vertical', 'ltr', true);
    b.focus();
    press(b, 'ArrowDown');
    expect(document.activeElement).toBe(d);
  });

  test('Space follows a link, and leaves a button to itself', () => {
    const { a, b } = setup('vertical');
    const followed = vi.fn((event: Event) => event.preventDefault());
    b.addEventListener('click', followed);
    expect(press(b, ' ').defaultPrevented).toBe(true);
    expect(followed).toHaveBeenCalledOnce();
    expect(press(a, ' ').defaultPrevented).toBe(false);
  });

  test('a link follows once while Space is held, and still scrolls nothing', () => {
    const { b } = setup('vertical');
    const followed = vi.fn((event: Event) => event.preventDefault());
    b.addEventListener('click', followed);
    press(b, ' ');
    expect(press(b, ' ', { repeat: true }).defaultPrevented).toBe(true);
    expect(press(b, ' ', { repeat: true }).defaultPrevented).toBe(true);
    expect(followed).toHaveBeenCalledOnce();
  });

  test('a key with a modifier, or one handled already, is left alone', () => {
    const { a } = setup('vertical');
    a.focus();
    for (const init of [
      { altKey: true },
      { ctrlKey: true },
      { metaKey: true },
      { shiftKey: true },
    ]) {
      expect(press(a, 'ArrowDown', init).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(a);
    }
    a.addEventListener('keydown', (event) => event.preventDefault(), { once: true });
    press(a, 'ArrowDown');
    expect(document.activeElement).toBe(a);
  });
});
