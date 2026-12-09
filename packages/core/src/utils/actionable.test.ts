import { describe, expect, test, vi } from 'vitest';
import { actionAttrs, actionClick, actionKind } from './actionable';

describe('actionable', () => {
  test('a link with `href`, a button with a click listener, or neither', () => {
    expect(actionKind('/trips', true)).toBe('link');
    expect(actionKind(undefined, true)).toBe('button');
    expect(actionKind(undefined, false)).toBeUndefined();
  });

  test('a button is an element with the role, out of the tab order while disabled', () => {
    expect(actionAttrs('button', undefined, false)).toEqual({
      role: 'button',
      tabindex: '0',
      'aria-disabled': undefined,
    });
    expect(actionAttrs('button', undefined, true)).toMatchObject({
      tabindex: undefined,
      'aria-disabled': 'true',
    });
    expect(actionAttrs('link', '/trips', false)).toMatchObject({ href: '/trips' });
  });

  test('a click: nothing for neither, canceled while disabled, else reported', () => {
    const onClick = vi.fn();
    const event = () => ({ preventDefault: vi.fn() });
    const quiet = event();
    actionClick(quiet, { acts: false, disabled: false, onClick });
    expect(onClick).not.toHaveBeenCalled();
    const blocked = event();
    actionClick(blocked, { acts: true, disabled: true, onClick });
    expect(blocked.preventDefault).toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    const used = event();
    actionClick(used, { acts: true, disabled: false, onClick });
    expect(onClick).toHaveBeenCalledWith(used);
  });
});
