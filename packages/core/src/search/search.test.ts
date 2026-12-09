import { describe, expect, expectTypeOf, test, vi } from 'vitest';
import { messagesFor } from '../locale/messages';
import type { KeyEvent } from '../parts';
import { createSearch, searchDefaults, type SearchProps } from './search';

// The search's behavior is tested through the Vue component; this holds its defaults to its props,
// and its key handling to any key event, not only a DOM one.
test('the defaults are of the props’ own types, as `layout`', () => {
  expectTypeOf(searchDefaults).toMatchTypeOf<Partial<SearchProps>>();
});

const setup = (props: SearchProps = {}) => {
  const onOpenChange = vi.fn();
  const search = createSearch({
    props: () => props,
    messages: () => messagesFor('en').search,
    id: 's',
    onOpenChange,
    onChange: () => {},
    onSearch: () => {},
  });
  return { search, onOpenChange };
};

const key = (name: string, init: Partial<Omit<KeyEvent, 'key' | 'preventDefault'>> = {}) => ({
  key: name,
  repeat: false,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  defaultPrevented: false,
  ...init,
  preventDefault: vi.fn(),
});

describe('handleFieldKeydown', () => {
  test('Down opens the view, and takes the key', () => {
    const { search, onOpenChange } = setup();
    const event = key('ArrowDown');
    search.handleFieldKeydown(event);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  test('Down with Shift, Alt, Ctrl, or Meta, or one already handled, is left alone', () => {
    const { search, onOpenChange } = setup();
    for (const init of [
      { shiftKey: true },
      { altKey: true },
      { ctrlKey: true },
      { metaKey: true },
      { defaultPrevented: true },
    ]) {
      const event = key('ArrowDown', init);
      search.handleFieldKeydown(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test('other keys, an open view, and a disabled search leave it alone', () => {
    for (const [props, name] of [
      [{}, 'ArrowUp'],
      [{ open: true }, 'ArrowDown'],
      [{ disabled: true }, 'ArrowDown'],
    ] as const) {
      const { search, onOpenChange } = setup(props);
      const event = key(name);
      search.handleFieldKeydown(event);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
  });
});

test('the view’s back and clear buttons, in its language', () => {
  const { search } = setup();
  expect(search.backButton()).toEqual({ label: 'Back', variant: 'standard', icon: 'back' });
  expect(search.clearButton()).toEqual({
    label: 'Clear',
    variant: 'standard',
    icon: 'close',
  });
});
