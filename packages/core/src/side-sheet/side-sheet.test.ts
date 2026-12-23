import { describe, expect, test, vi } from 'vitest';
import { en } from '../locale/messages/en';
import {
  createSideSheet,
  sideSheetModalSkeleton,
  sideSheetSkeleton,
  type SideSheetContent,
  type SideSheetProps,
} from './side-sheet';

const setup = (props: SideSheetProps = {}, content?: SideSheetContent, shown?: () => boolean) => {
  const onOpenChange = vi.fn();
  const sheet = createSideSheet({
    props: () => props,
    content: content && (() => content),
    shown,
    messages: () => en.sheet,
    id: 's',
    onOpenChange,
  });
  return { sheet, onOpenChange };
};

describe('createSideSheet', () => {
  test('standard by default: a landmark beside the content, closed and out of reach', () => {
    const { sheet } = setup();
    expect(sheet.modal()).toBe(false);
    expect(sheet.skeleton()).toBe(sideSheetSkeleton);
    expect(sheet.parts.root()).toEqual({
      class: 'rio-side-sheet',
      role: 'complementary',
      'aria-label': 'Side sheet',
      'data-side': 'end',
      inert: '',
    });
    expect(setup({ open: true }).sheet.parts.root()).toMatchObject({
      'data-open': '',
      inert: undefined,
    });
  });

  test('along the start edge, standard or modal', () => {
    for (const modal of [false, true]) {
      expect(setup({ side: 'start', modal }).sheet.parts.root()['data-side']).toBe('start');
    }
  });

  test('modal: a <dialog>, which is a dialog already', () => {
    const { sheet } = setup({ modal: true, open: true });
    expect(sheet.skeleton()).toBe(sideSheetModalSkeleton);
    expect(sheet.parts.root()).toMatchObject({
      role: undefined,
      'data-modal': '',
      'data-open': undefined,
      inert: undefined,
    });
  });

  test('named by its headline; a back button and the actions as asked', () => {
    const { sheet } = setup({ backButton: true }, { headline: true, actions: true });
    expect(sheet.parts.root()).toMatchObject({
      'aria-labelledby': 's-headline',
      'aria-label': undefined,
    });
    expect(sheet.parts.headline().id).toBe('s-headline');
    expect([sheet.showsBack(), sheet.showsHeadline(), sheet.showsActions()]).toEqual([
      true,
      true,
      true,
    ]);
  });

  test('a closed modal sheet, whose headline doesn’t render, isn’t named by it', () => {
    const closed = setup({ modal: true }, { headline: true, actions: false });
    expect(closed.sheet.showsPanel()).toBe(false);
    expect(closed.sheet.parts.root()).toMatchObject({
      'aria-labelledby': undefined,
      'aria-label': 'Side sheet',
    });
    const open = setup({ modal: true, open: true }, { headline: true, actions: false });
    expect(open.sheet.parts.root()['aria-labelledby']).toBe('s-headline');
  });

  test('the panel renders while standard, and while modal from opening until the closing motion ends', () => {
    expect(setup().sheet.showsPanel()).toBe(true);
    expect(setup({ open: true }).sheet.showsPanel()).toBe(true);
    expect(setup({ modal: true, open: true }).sheet.showsPanel()).toBe(true);
    expect(setup({ modal: true }).sheet.showsPanel()).toBe(false);
    let closing = true;
    const { sheet } = setup({ modal: true }, undefined, () => closing);
    expect(sheet.showsPanel()).toBe(true);
    closing = false;
    expect(sheet.showsPanel()).toBe(false);
  });

  test('the close button asks to close an open sheet', () => {
    const open = setup({ open: true });
    open.sheet.handleClose();
    expect(open.onOpenChange).toHaveBeenCalledWith(false);
    const closed = setup();
    closed.sheet.handleClose();
    expect(closed.onOpenChange).not.toHaveBeenCalled();
  });
});

test('its back and close buttons, in its language', () => {
  const { sheet } = setup();
  expect(sheet.backButton()).toEqual({ label: 'Back', variant: 'standard', icon: 'back' });
  expect(sheet.closeButton()).toEqual({ label: 'Close', variant: 'standard', icon: 'close' });
});
