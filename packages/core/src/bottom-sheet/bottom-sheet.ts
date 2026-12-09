// The modal bottom sheet: a surface that rises from the bottom of the window over a scrim, for
// secondary content, as a list of actions. Props, parts, and the drag handle's press.
//
// - It is a `<dialog>` shown with `showModal()` (`attachBottomSheet`): the rest of the page is
//   inert until it closes. It is named by `label`, or else by `messages.bottomSheet`.
// - It has two heights: partly expanded, with half the window's height showing, and expanded, all
//   of it showing. A sheet taller than half the window opens partly expanded; a shorter one opens
//   expanded, and has only that height. `attachBottomSheet` measures how far the partly expanded
//   sheet sits below its full height (`BottomSheetLayout`), and reports the height it moves to.
// - The drag handle is a button, at the top of the sheet: pressing it expands a partly expanded
//   sheet, and closes an expanded one. Its name says which. Without it (`dragHandle` off), the
//   sheet opens expanded.

import type { SheetMessages } from '../locale/messages';
import type { PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';

export interface BottomSheetProps {
  /** Whether the sheet is shown. */
  open?: boolean;
  /** Names the sheet. Without it, `messages.bottomSheet` does. */
  label?: string;
  /** Shows the drag handle, which changes the sheet's height or closes it. Defaults to true. */
  dragHandle?: boolean;
}

export const bottomSheetDefaults = {
  open: false,
  dragHandle: true,
} satisfies Omit<Required<BottomSheetProps>, 'label'>;

/** The sheet's heights: partly expanded, with half the window showing, or expanded */
export type BottomSheetDetent = 'partial' | 'expanded';

/** What `attachBottomSheet` measures, which the adapter keeps */
export interface BottomSheetLayout {
  /**
   * How far a partly expanded sheet sits below its full height, in px, or `undefined` for a sheet
   * that has only the expanded height
   */
  partialOffset: number | undefined;
}

export interface BottomSheetOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => BottomSheetProps;
  messages: () => SheetMessages;
  /** The height the sheet is at, as `attachBottomSheet` reports it. Defaults to expanded. */
  detent?: () => BottomSheetDetent;
  /** What `attachBottomSheet` measured */
  layout?: () => BottomSheetLayout | undefined;
  /** Whether the content is scrolled from its top, as `attachBottomSheet` reports it */
  scrolled?: () => boolean;
  /** The drag handle asks to expand the sheet. */
  onDetentChange: (detent: BottomSheetDetent) => void;
  /** The drag handle asks to close the sheet. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
  /**
   * Whether the content still shows, closed, until the closing motion ends (`attachBottomSheet`'s
   * `onClosed`), as the adapter keeps it. Without it, the content shows while `open`.
   */
  shown?: () => boolean;
}

/**
 * The classes the sheet's DOM behavior selects on (`interaction.ts`), as its parts write them: one
 * place for both.
 */
export const BOTTOM_SHEET_CLASS = {
  header: 'rio-bottom-sheet__header',
  content: 'rio-bottom-sheet__content',
} as const;

/**
 * The bottom sheet's markup, part by part. `bottomSheetSkeleton` says how the adapter nests them.
 */
export interface BottomSheetParts {
  /** The `<dialog>`, shown in the top layer */
  root: () => PartAttrs;
  /** The top of the sheet, 48px high, which drags it, around the drag handle */
  header: () => PartAttrs;
  /** The drag handle, a button */
  handle: () => PartAttrs;
  /** Holds the app's content, which scrolls when it doesn't fit. */
  content: () => PartAttrs;
}

type BottomSheetPart = keyof BottomSheetParts;
type BottomSheetWhen = 'showsContent' | 'showsHeader';

/**
 * The markup of an open bottom sheet. The parts inside render from opening until
 * `attachBottomSheet`'s `onClosed`; a closed sheet is the empty `<dialog>`.
 */
export const bottomSheetSkeleton: PartNode<BottomSheetPart, BottomSheetWhen> = {
  part: 'root',
  tag: 'dialog',
  children: [
    {
      part: 'header',
      tag: 'div',
      when: 'showsHeader',
      children: [{ part: 'handle', tag: 'button' }],
    },
    { part: 'content', tag: 'div', when: 'showsContent', content: true },
  ],
};

export interface BottomSheetApi extends Record<BottomSheetWhen, () => boolean> {
  parts: BottomSheetParts;
  /** Whether it has a drag handle, for `attachBottomSheet`; the header shows it (`showsHeader`). */
  showsHandle: () => boolean;
  /** The height it is at: expanded, unless it is partly expanded and has that height */
  detent: () => BottomSheetDetent;
  /** Attach to the drag handle's `click`: expands a partly expanded sheet, or closes it. */
  handleHandleClick: () => void;
}

/** A modal bottom sheet: its parts, the height it is at, and its drag handle's press */
export function createBottomSheet(options: BottomSheetOptions): BottomSheetApi {
  const props = () => resolveProps(bottomSheetDefaults, options.props());
  const showsHandle = () => props().dragHandle;
  /** From opening until the closing motion ends */
  const showsContent = () => !!props().open || !!options.shown?.();
  const partialOffset = () => (showsHandle() ? options.layout?.()?.partialOffset : undefined);
  const detent = (): BottomSheetDetent =>
    options.detent?.() === 'partial' && partialOffset() !== undefined ? 'partial' : 'expanded';

  return {
    parts: {
      root() {
        const offset = partialOffset();
        return {
          class: 'rio-bottom-sheet',
          'aria-label': props().label ?? options.messages().bottomSheet,
          'data-detent': detent(),
          style: partStyle({
            '--rio-bottom-sheet-partial': px(offset),
          }),
        };
      },
      header: () => ({ class: BOTTOM_SHEET_CLASS.header }),
      handle: () => ({
        class: 'rio-bottom-sheet__handle rio-focus-ring',
        type: 'button',
        // What a press does: expand, or close
        'aria-label':
          detent() === 'partial' ? options.messages().expand : options.messages().dismiss,
      }),
      // Scrolled from its top, the content leaves a drag down to scrolling it.
      content: () => ({
        class: BOTTOM_SHEET_CLASS.content,
        'data-scrolled': options.scrolled?.() ? '' : undefined,
      }),
    },
    showsHandle,
    showsContent,
    showsHeader: () => showsContent() && showsHandle(),
    detent,
    handleHandleClick() {
      if (detent() === 'partial') options.onDetentChange('expanded');
      else options.onOpenChange(false);
    },
  };
}
