import { describe, expect, test, vi } from 'vitest';
import { en } from '../locale/messages/en';
import {
  createBottomSheet,
  type BottomSheetDetent,
  type BottomSheetLayout,
  type BottomSheetProps,
} from './bottom-sheet';

const setup = (
  props: BottomSheetProps = {},
  state: { detent?: BottomSheetDetent; layout?: BottomSheetLayout; scrolled?: boolean } = {},
) => {
  const onDetentChange = vi.fn();
  const onOpenChange = vi.fn();
  const sheet = createBottomSheet({
    props: () => props,
    messages: () => en.sheet,
    detent: () => state.detent ?? 'expanded',
    layout: () => state.layout,
    scrolled: () => !!state.scrolled,
    onDetentChange,
    onOpenChange,
  });
  return { sheet, onDetentChange, onOpenChange };
};

describe('createBottomSheet', () => {
  test('its content and header show while open, and closed, while the adapter says it still shows', () => {
    let shown = false;
    const sheet = createBottomSheet({
      props: () => ({ open: false }),
      messages: () => en.sheet,
      shown: () => shown,
      onDetentChange: () => {},
      onOpenChange: () => {},
    });
    expect([sheet.showsContent(), sheet.showsHeader(), sheet.showsHandle()]).toEqual([
      false,
      false,
      true,
    ]);
    shown = true;
    expect([sheet.showsContent(), sheet.showsHeader()]).toEqual([true, true]);
    expect(setup({ open: true, dragHandle: false }).sheet.showsHeader()).toBe(false);
  });

  test('a dialog named by its label, or else "Bottom sheet", expanded, with a drag handle', () => {
    const { sheet } = setup();
    expect(sheet.parts.root()).toEqual({
      class: 'rio-bottom-sheet',
      'aria-label': 'Bottom sheet',
      'data-detent': 'expanded',
      style: undefined,
    });
    expect(setup({ label: 'Share' }).sheet.parts.root()['aria-label']).toBe('Share');
    expect(sheet.showsHandle()).toBe(true);
    expect(sheet.parts.handle()).toEqual({
      class: 'rio-bottom-sheet__handle rio-focus-ring',
      type: 'button',
      'aria-label': 'Dismiss bottom sheet',
    });
  });

  test('partly expanded, where it has that height: its offset in the style', () => {
    const { sheet } = setup({}, { detent: 'partial', layout: { partialOffset: 240 } });
    expect(sheet.detent()).toBe('partial');
    expect(sheet.parts.root()).toMatchObject({
      'data-detent': 'partial',
      style: '--rio-bottom-sheet-partial: 240px',
    });
    expect(sheet.parts.handle()['aria-label']).toBe('Expand bottom sheet');
    // Without the height, or without the handle, it is expanded.
    expect(
      setup({}, { detent: 'partial', layout: { partialOffset: undefined } }).sheet.detent(),
    ).toBe('expanded');
    expect(
      setup(
        { dragHandle: false },
        { detent: 'partial', layout: { partialOffset: 240 } },
      ).sheet.detent(),
    ).toBe('expanded');
  });

  test('the handle expands a partly expanded sheet, and closes an expanded one', () => {
    const partial = setup({ open: true }, { detent: 'partial', layout: { partialOffset: 240 } });
    partial.sheet.handleHandleClick();
    expect(partial.onDetentChange).toHaveBeenCalledWith('expanded');
    expect(partial.onOpenChange).not.toHaveBeenCalled();
    const expanded = setup({ open: true });
    expanded.sheet.handleHandleClick();
    expect(expanded.onOpenChange).toHaveBeenCalledWith(false);
  });

  test('scrolled from its top, the content says so', () => {
    expect(setup({}, { scrolled: true }).sheet.parts.content()['data-scrolled']).toBe('');
    expect(setup().sheet.parts.content()['data-scrolled']).toBeUndefined();
  });
});
