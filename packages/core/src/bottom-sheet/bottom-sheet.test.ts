import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { en } from '../locale/messages/en';
import {
  bottomSheetDefaults,
  bottomSheetModalSkeleton,
  bottomSheetSkeleton,
  createBottomSheet,
  type BottomSheetContent,
  type BottomSheetLayout,
  type BottomSheetProps,
} from './bottom-sheet';

const setup = (
  props: BottomSheetProps = {},
  state: {
    layout?: BottomSheetLayout;
    scrolled?: boolean;
    content?: BottomSheetContent;
  } = {},
) => {
  const onDetentChange = vi.fn();
  const onOpenChange = vi.fn();
  const sheet = createBottomSheet({
    props: () => props,
    content: () => state.content ?? { headline: false, bar: false },
    messages: () => en.sheet,
    id: 'sheet',
    layout: () => state.layout,
    scrolled: () => !!state.scrolled,
    onDetentChange,
    onOpenChange,
  });
  return { sheet, onDetentChange, onOpenChange };
};

/** A standard sheet 600px high, in 800px of room, with its preview 544px below expanded */
const MEASURED: BottomSheetLayout = { offset: 544, room: 800, full: false };

describe('createBottomSheet', () => {
  test('standard, with the drag handle and a 56px preview, unless the props say otherwise', () => {
    expect(bottomSheetDefaults).toEqual({
      open: false,
      modal: false,
      dragHandle: true,
      previewHeight: 56,
    });
    const { sheet } = setup();
    expect(sheet.modal()).toBe(false);
    expect(sheet.skeleton()).toBe(bottomSheetSkeleton);
    expect(setup({ modal: true }).sheet.skeleton()).toBe(bottomSheetModalSkeleton);
  });

  describe('standard', () => {
    test('a complementary landmark, closed out of reach, its preview height in the style', () => {
      const { sheet } = setup();
      expect(sheet.parts.root()).toEqual({
        class: 'rio-bottom-sheet',
        role: 'complementary',
        'aria-labelledby': undefined,
        'aria-label': 'Bottom sheet',
        'data-detent': 'expanded',
        'data-full': undefined,
        'data-open': undefined,
        inert: '',
        style: '--rio-bottom-sheet-preview: 56px',
      });
      // Its parts render, open or closed.
      expect([sheet.showsContent(), sheet.showsHeader(), sheet.showsHandle()]).toEqual([
        true,
        true,
        true,
      ]);
      const open = setup({ open: true, previewHeight: 120 }, { layout: MEASURED }).sheet;
      expect(open.parts.root()).toMatchObject({
        'data-open': '',
        inert: undefined,
        style:
          '--rio-bottom-sheet-preview: 120px; --rio-bottom-sheet-offset: 544px; ' +
          '--rio-bottom-sheet-room: 800px',
      });
    });

    test('at its preview, where it has one; the handle expands it, and lowers it again', () => {
      const preview = setup({ open: true, detent: 'preview' }, { layout: MEASURED });
      expect(preview.sheet.detent()).toBe('preview');
      expect(preview.sheet.parts.root()['data-detent']).toBe('preview');
      expect(preview.sheet.parts.handle()).toEqual({
        class: 'rio-bottom-sheet__handle rio-focus-ring',
        type: 'button',
        'aria-label': 'Expand bottom sheet',
        disabled: undefined,
        inert: undefined,
      });
      preview.sheet.handleHandleClick();
      expect(preview.onDetentChange).toHaveBeenCalledWith('expanded');
      const expanded = setup({ open: true, detent: 'expanded' }, { layout: MEASURED });
      expect(expanded.sheet.parts.handle()['aria-label']).toBe('Collapse bottom sheet');
      expanded.sheet.handleHandleClick();
      expect(expanded.onDetentChange).toHaveBeenCalledWith('preview');
      expect(expanded.onOpenChange).not.toHaveBeenCalled();
    });

    test('with one height, or without the handle, it is expanded, and its handle has nowhere to go', () => {
      const one = setup({ open: true, detent: 'preview' }, { layout: { offset: undefined } });
      expect(one.sheet.detent()).toBe('expanded');
      expect(one.sheet.parts.handle().disabled).toBe('');
      one.sheet.handleHandleClick();
      expect(one.onDetentChange).not.toHaveBeenCalled();
      const without = setup(
        { open: true, dragHandle: false, detent: 'preview' },
        { layout: MEASURED },
      );
      expect(without.sheet.detent()).toBe('expanded');
      expect(without.sheet.showsHeader()).toBe(false);
    });

    test('at its full height, the handle gives way to the collapse button before the headline', () => {
      const full = setup(
        { open: true, detent: 'expanded' },
        {
          layout: { ...MEASURED, full: true },
          content: { headline: true, bar: false },
        },
      );
      expect([full.sheet.fullHeight(), full.sheet.collapsible()]).toEqual([true, true]);
      expect(full.sheet.parts.root()['data-full']).toBe('');
      expect(full.sheet.parts.handle().inert).toBe('');
      expect([
        full.sheet.showsBar(),
        full.sheet.showsCollapse(),
        full.sheet.showsHeadline(),
      ]).toEqual([true, true, true]);
      expect(full.sheet.collapseButton()).toEqual({
        label: 'Collapse bottom sheet',
        variant: 'standard',
        icon: 'collapse-sheet',
      });
      full.sheet.handleCollapse();
      expect(full.onDetentChange).toHaveBeenCalledWith('preview');
      // At its preview, filling its room or not, it isn't at its full height.
      const preview = setup(
        { open: true, detent: 'preview' },
        { layout: { ...MEASURED, full: true } },
      );
      expect(preview.sheet.fullHeight()).toBe(false);
      expect(preview.sheet.showsBar()).toBe(false);
    });

    test('with one height, at its full height, it has no collapse button: nowhere to go back to', () => {
      for (const [props, layout] of [
        [{ open: true, dragHandle: false }, MEASURED],
        [{ open: true }, { offset: undefined, full: true }],
      ] as const) {
        const { sheet } = setup(props, {
          layout: { ...layout, full: true },
          content: { headline: true, bar: false },
        });
        expect([
          sheet.fullHeight(),
          sheet.collapsible(),
          sheet.showsCollapse(),
          sheet.showsHeadline(),
        ]).toEqual([true, false, false, true]);
      }
    });

    test('named by its headline, or else its label; the app’s own row replaces the headline’s', () => {
      const headline = setup({ label: 'Places' }, { content: { headline: true, bar: false } });
      expect(headline.sheet.parts.root()).toMatchObject({
        'aria-labelledby': 'sheet-headline',
        'aria-label': undefined,
      });
      expect(headline.sheet.parts.headline()).toEqual({
        class: 'rio-bottom-sheet__headline',
        id: 'sheet-headline',
      });
      expect(setup({ label: 'Places' }).sheet.parts.root()['aria-label']).toBe('Places');
      const custom = setup(
        { open: true, detent: 'expanded' },
        {
          layout: { ...MEASURED, full: true },
          content: { headline: true, bar: true },
        },
      ).sheet;
      expect([custom.showsBar(), custom.showsCustomBar(), custom.showsHeadline()]).toEqual([
        false,
        true,
        false,
      ]);
      expect(custom.parts.customBar()).toEqual({ class: 'rio-bottom-sheet__bar' });
    });
  });

  describe('modal', () => {
    test('its parts show while open, and closed, while the adapter says it still shows', () => {
      let shown = false;
      const sheet = createBottomSheet({
        props: () => ({ open: false, modal: true }),
        messages: () => en.sheet,
        id: 'sheet',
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
      expect(setup({ open: true, modal: true, dragHandle: false }).sheet.showsHeader()).toBe(false);
    });

    test('a dialog named by its label, or else "Bottom sheet", expanded, with a drag handle', () => {
      const { sheet } = setup({ modal: true });
      expect(sheet.parts.root()).toEqual({
        class: 'rio-bottom-sheet',
        'aria-labelledby': undefined,
        'aria-label': 'Bottom sheet',
        'data-modal': '',
        'data-detent': 'expanded',
        style: undefined,
      });
      expect(setup({ modal: true, label: 'Share' }).sheet.parts.root()['aria-label']).toBe('Share');
      expect(sheet.parts.handle()).toEqual({
        class: 'rio-bottom-sheet__handle rio-focus-ring',
        type: 'button',
        'aria-label': 'Dismiss bottom sheet',
        disabled: undefined,
        inert: undefined,
      });
    });

    test('partly expanded, where it has that height: its offset in the style', () => {
      const { sheet } = setup({ modal: true, detent: 'partial' }, { layout: { offset: 240 } });
      expect(sheet.detent()).toBe('partial');
      expect(sheet.parts.root()).toMatchObject({
        'data-detent': 'partial',
        style: '--rio-bottom-sheet-offset: 240px',
      });
      expect(sheet.parts.handle()['aria-label']).toBe('Expand bottom sheet');
      // Without the height, or without the handle, it is expanded.
      expect(
        setup({ modal: true, detent: 'partial' }, { layout: { offset: undefined } }).sheet.detent(),
      ).toBe('expanded');
      expect(
        setup(
          { modal: true, dragHandle: false, detent: 'partial' },
          { layout: { offset: 240 } },
        ).sheet.detent(),
      ).toBe('expanded');
    });

    test('the handle expands a partly expanded sheet, and closes an expanded one', () => {
      const partial = setup(
        { open: true, modal: true, detent: 'partial' },
        { layout: { offset: 240 } },
      );
      partial.sheet.handleHandleClick();
      expect(partial.onDetentChange).toHaveBeenCalledWith('expanded');
      expect(partial.onOpenChange).not.toHaveBeenCalled();
      const expanded = setup({ open: true, modal: true });
      expanded.sheet.handleHandleClick();
      expect(expanded.onOpenChange).toHaveBeenCalledWith(false);
    });

    test('never at a full height, with no collapse button', () => {
      const { sheet } = setup(
        { open: true, modal: true },
        { layout: { offset: undefined, full: true }, content: { headline: true, bar: false } },
      );
      expect([sheet.fullHeight(), sheet.showsCollapse(), sheet.showsBar()]).toEqual([
        false,
        false,
        true,
      ]);
    });
  });

  describe('detent', () => {
    const warnings = () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      onTestFinished(() => warn.mockRestore());
      return warn;
    };

    test('without a value, at its lower height where it has one, and else expanded', () => {
      expect(setup({}, { layout: MEASURED }).sheet.detent()).toBe('preview');
      expect(setup({ modal: true }, { layout: { offset: 240 } }).sheet.detent()).toBe('partial');
      expect(setup({ modal: true }, { layout: { offset: undefined } }).sheet.detent()).toBe(
        'expanded',
      );
      // Not measured yet
      expect(setup().sheet.detent()).toBe('expanded');
      expect(setup({ detent: 'expanded' }, { layout: MEASURED }).sheet.detent()).toBe('expanded');
    });

    test('the other variant’s height gives its lower one, warned of once as the value comes', () => {
      const warn = warnings();
      const props: BottomSheetProps = { detent: 'partial' };
      const { sheet } = setup(props, { layout: MEASURED });
      expect(sheet.detent()).toBe('preview');
      expect(sheet.parts.root()['data-detent']).toBe('preview');
      expect(warn.mock.calls).toEqual([
        [
          "[Rio] detent 'partial' is a modal bottom sheet's height: a standard one is at 'preview' or 'expanded'.",
        ],
      ]);
      props.detent = 'expanded';
      expect(sheet.detent()).toBe('expanded');
      props.detent = 'partial';
      expect(sheet.detent()).toBe('preview');
      expect(warn).toHaveBeenCalledTimes(2);
      // Without the lower height, it is expanded.
      expect(setup({ detent: 'partial' }, { layout: { offset: undefined } }).sheet.detent()).toBe(
        'expanded',
      );
      warn.mockClear();
      const modal = setup({ modal: true, detent: 'preview' }, { layout: { offset: 240 } });
      expect(modal.sheet.detent()).toBe('partial');
      expect(warn.mock.calls).toEqual([
        [
          "[Rio] detent 'preview' is a standard bottom sheet's height: a modal one is at 'partial' or 'expanded'.",
        ],
      ]);
    });

    test('turned modal, or standard, the height it had isn’t warned of: it is at the other’s', () => {
      const warn = warnings();
      const props: BottomSheetProps = { detent: 'preview' };
      const { sheet } = setup(props, { layout: { offset: 240 } });
      expect(sheet.detent()).toBe('preview');
      props.modal = true;
      expect(sheet.detent()).toBe('partial');
      props.modal = false;
      props.detent = 'partial';
      expect(sheet.detent()).toBe('preview');
      expect(warn).toHaveBeenCalledOnce();
    });

    test('a height it lacks, with the drag handle or not, isn’t warned of, nor no value', () => {
      const warn = warnings();
      const props: BottomSheetProps = { detent: 'expanded' };
      const { sheet } = setup(props, { layout: MEASURED });
      expect(sheet.detent()).toBe('expanded');
      props.detent = undefined;
      expect(sheet.detent()).toBe('preview');
      expect(
        setup({ modal: true, detent: 'partial' }, { layout: { offset: undefined } }).sheet.detent(),
      ).toBe('expanded');
      expect(
        setup({ dragHandle: false, detent: 'preview' }, { layout: MEASURED }).sheet.detent(),
      ).toBe('expanded');
      expect(warn).not.toHaveBeenCalled();
    });
  });

  test('scrolled from its top, the content says so', () => {
    expect(setup({}, { scrolled: true }).sheet.parts.content()['data-scrolled']).toBe('');
    expect(setup().sheet.parts.content()['data-scrolled']).toBeUndefined();
  });
});
