import { afterEach, describe, expect, test, vi } from 'vitest';
import { attachPressKeys, followLinkOnSpace, type PressKeysHandle } from './press-keys';

let handle: PressKeysHandle | undefined;
let element: HTMLElement;

const setup = (html: string) => {
  document.body.insertAdjacentHTML('beforeend', html);
  element = document.body.lastElementChild as HTMLElement;
  handle = attachPressKeys(element);
  const onClick = vi.fn((event: Event) => event.preventDefault());
  element.addEventListener('click', onClick);
  return onClick;
};

const key = (type: 'keydown' | 'keyup', init: KeyboardEventInit, target: Element = element) =>
  target.dispatchEvent(new KeyboardEvent(type, { bubbles: true, cancelable: true, ...init }));

afterEach(() => {
  handle?.detach();
  element?.remove();
});

describe('attachPressKeys', () => {
  test('a role="button" element: Enter clicks as it goes down, Space as it comes up', () => {
    const onClick = setup('<div role="button" tabindex="0">Open</div>');
    expect(key('keydown', { key: 'Enter' })).toBe(false);
    expect(onClick).toHaveBeenCalledOnce();
    // Space going down scrolls nothing, and clicks nothing yet.
    expect(key('keydown', { key: ' ' })).toBe(false);
    expect(onClick).toHaveBeenCalledOnce();
    key('keyup', { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  test('a link follows itself with Space too, as it goes down; Enter is the browser’s own', () => {
    const onClick = setup('<a href="#place">Place</a>');
    expect(key('keydown', { key: 'Enter' })).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
    expect(key('keydown', { key: ' ' })).toBe(false);
    expect(onClick).toHaveBeenCalledOnce();
    key('keyup', { key: ' ' });
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a link follows itself once while Space is held, and still scrolls nothing', () => {
    const onClick = setup('<a href="#place">Place</a>');
    key('keydown', { key: ' ' });
    expect(key('keydown', { key: ' ', repeat: true })).toBe(false);
    expect(key('keydown', { key: ' ', repeat: true })).toBe(false);
    key('keyup', { key: ' ' });
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a disabled button, a key held with a modifier, or a key from inside, is left alone', () => {
    const onClick = setup('<div role="button" aria-disabled="true"><input /></div>');
    key('keydown', { key: 'Enter' });
    element.removeAttribute('aria-disabled');
    key('keydown', { key: 'Enter', ctrlKey: true });
    key('keydown', { key: 'Enter' }, element.querySelector('input')!);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('Space let go elsewhere, after the focus went away, clicks nothing', () => {
    const onClick = setup('<div role="button" tabindex="0">Open</div>');
    key('keydown', { key: ' ' });
    element.dispatchEvent(new FocusEvent('blur'));
    key('keyup', { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('followLinkOnSpace', () => {
  const down = (init: KeyboardEventInit) =>
    new KeyboardEvent('keydown', { cancelable: true, ...init });
  const link = (html: string) => {
    document.body.insertAdjacentHTML('beforeend', html);
    element = document.body.lastElementChild as HTMLElement;
    const onClick = vi.fn((event: Event) => event.preventDefault());
    element.addEventListener('click', onClick);
    return onClick;
  };

  test('Space on a link follows it, and scrolls nothing', () => {
    const onClick = link('<a href="#place">Place</a>');
    const event = down({ key: ' ' });
    expect(followLinkOnSpace(event, element)).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('held, it is still Space on a link, which follows nothing more', () => {
    const onClick = link('<a href="#place">Place</a>');
    const event = down({ key: ' ', repeat: true });
    expect(followLinkOnSpace(event, element)).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('another key, or an `<a>` without `href`, is left alone', () => {
    const onClick = link('<a href="#place">Place</a>');
    const enter = down({ key: 'Enter' });
    expect(followLinkOnSpace(enter, element)).toBe(false);
    element.removeAttribute('href');
    const space = down({ key: ' ' });
    expect(followLinkOnSpace(space, element)).toBe(false);
    expect([enter.defaultPrevented, space.defaultPrevented]).toEqual([false, false]);
    expect(onClick).not.toHaveBeenCalled();
  });
});
