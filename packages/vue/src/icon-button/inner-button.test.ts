import { expect, test } from 'vitest';
import { innerButtonProps } from './inner-button';

test('an inner button’s attributes, label, variant, and whether it can be used, as props', () => {
  expect(
    innerButtonProps({
      label: 'Next month',
      variant: 'standard',
      icon: 'next',
      disabled: true,
      attrs: { class: 'rio-date-picker__nav', 'aria-expanded': 'false' },
    }),
  ).toEqual({
    class: 'rio-date-picker__nav',
    'aria-expanded': 'false',
    label: 'Next month',
    variant: 'standard',
    disabled: true,
  });
});

test('without attributes, or a say on whether it can be used, the button’s own stay', () => {
  expect(innerButtonProps({ label: 'Close', variant: 'standard', icon: 'close' })).toEqual({
    label: 'Close',
    variant: 'standard',
    disabled: undefined,
  });
});
