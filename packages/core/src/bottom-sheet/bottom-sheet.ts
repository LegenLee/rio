// The bottom sheet: a surface at the bottom of the page or the window, for secondary content.
// Props, parts, the heights it rests at, and the presses of its drag handle and collapse button.
//
// - Standard (`modal` off): the root is a place at the bottom of what holds it, as high as the
//   sheet's preview (`previewHeight`), which the app lays out as a row of its own, or places with
//   `position: fixed` or `absolute`. The surface rises from the root's bottom over what is above,
//   up to the top of the root's parent, or of the window where the root is fixed. The page stays
//   in reach: a landmark complementary to its content (`role="complementary"`). Closed, the root
//   has no height, and is out of reach.
// - Modal: a `<dialog>` shown with `showModal()` (`attachBottomSheet`), over a scrim, the rest of
//   the page inert until it closes. Its parts render from opening until the closing motion ends.
// - Two heights each. A standard sheet's preview, with `previewHeight` of it showing, and
//   expanded, as high as its content, up to its room. A modal sheet's partly expanded, with half
//   the window showing, and expanded. A sheet with no more than the lower height to show has only
//   the expanded one, and so does one without the drag handle. `attachBottomSheet` measures how far
//   the lower height sits below the expanded one (`BottomSheetLayout`), and reports the height it
//   moves to.
// - `detent` is the height it is at, and closed, the one it opens at. A height it can't take, the
//   other variant's or one it lacks, gives its lower height, or expanded where it has only that:
//   as it opens, and as the app asks for that height, `attachBottomSheet` reports the one it is at
//   in its place. A height it loses while open, it doesn't: it goes back to `detent` as that comes
//   back. The other variant's is warned of in the console as the value comes; the one it lacks
//   depends on its content and the window.
// - The drag handle is a button at the top of the sheet. Pressing it expands a sheet at its lower
//   height; expanded, it lowers a standard sheet to its preview, and closes a modal one. Its name
//   says which. A standard sheet expanded to the top of its room is at its full height: the drag
//   handle goes, and a collapse button before the headline takes the sheet back to its preview.
// - A headline, in a row of its own below the drag handle, names the sheet. Without it, `label`
//   does, or else `messages.bottomSheet`. The app may put its own row there (`content().bar`).

import type { SheetMessages } from '../locale/messages';
import type { InnerButton, PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';

/**
 * The sheet's heights: a standard sheet's preview, a modal sheet's partly expanded, with half the
 * window showing, or expanded
 */
export type BottomSheetDetent = 'preview' | 'partial' | 'expanded';

export interface BottomSheetProps {
  /** Whether the sheet is shown. */
  open?: boolean;
  /** Over the page, above a scrim, rather than with it. Defaults to false. */
  modal?: boolean;
  /** Names the sheet, where it has no headline. Without either, `messages.bottomSheet` does. */
  label?: string;
  /** Shows the drag handle, which changes the sheet's height or closes it. Defaults to true. */
  dragHandle?: boolean;
  /** How much of a standard sheet its preview shows, in px. Defaults to 56. */
  previewHeight?: number;
  /**
   * The height it is at, and closed, the one it opens at: expanded, or else its lower one, which
   * it is at without a value too. Where it has only the expanded height, it is expanded.
   */
  detent?: BottomSheetDetent;
}

export const bottomSheetDefaults = {
  open: false,
  modal: false,
  dragHandle: true,
  previewHeight: 56,
} satisfies Omit<Required<BottomSheetProps>, 'label' | 'detent'>;

/** What `attachBottomSheet` measures, which the adapter keeps */
export interface BottomSheetLayout {
  /**
   * How far the sheet sits below its expanded height at its lower one, the preview or partly
   * expanded, in px, or `undefined` for a sheet that has only the expanded height
   */
  offset: number | undefined;
  /** A standard sheet's room: how high it may rise, from the root's bottom, in px */
  room?: number;
  /** Whether a standard sheet, expanded, reaches the top of its room */
  full?: boolean;
}

/** What the adapter has to put in the sheet, which only the adapter can see */
export interface BottomSheetContent {
  headline: boolean;
  /** The app's own row in place of the headline's, as its own app bar */
  bar: boolean;
}

export interface BottomSheetOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => BottomSheetProps;
  /** Without it, the sheet has only its content. */
  content?: () => BottomSheetContent;
  messages: () => SheetMessages;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
  /** What `attachBottomSheet` measured */
  layout?: () => BottomSheetLayout | undefined;
  /** Whether the content is scrolled from its top, as `attachBottomSheet` reports it */
  scrolled?: () => boolean;
  /** The drag handle or the collapse button asks the sheet to another height (`detent`). */
  onDetentChange: (detent: BottomSheetDetent) => void;
  /** The drag handle asks to close a modal sheet. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
  /**
   * A modal sheet's: whether its parts still show, closed, until the closing motion ends
   * (`attachBottomSheet`'s `onClosed`), as the adapter keeps it. Without it, they show while
   * `open`. A standard sheet's always show.
   */
  shown?: () => boolean;
}

/**
 * The classes the sheet's DOM behavior selects on (`interaction.ts`, `standard.ts`), as its parts
 * write them: one place for both.
 */
export const BOTTOM_SHEET_CLASS = {
  surface: 'rio-bottom-sheet__surface',
  header: 'rio-bottom-sheet__header',
  handle: 'rio-bottom-sheet__handle',
  bar: 'rio-bottom-sheet__bar',
  collapse: 'rio-bottom-sheet__collapse',
  content: 'rio-bottom-sheet__content',
} as const;

/** The bottom sheet's markup, part by part. The skeletons say how the adapter nests them. */
export interface BottomSheetParts {
  /** A modal sheet's `<dialog>`, or a standard sheet's place at the bottom of what holds it */
  root: () => PartAttrs;
  /** The sheet itself, which rises from the root's bottom: a modal sheet's lays out as the root */
  surface: () => PartAttrs;
  /** The top of the sheet, 48px high, which drags it, around the drag handle */
  header: () => PartAttrs;
  /** The drag handle, a button */
  handle: () => PartAttrs;
  /** The headline's row, which drags the sheet too, with the collapse button at its full height */
  bar: () => PartAttrs;
  /** Holds the collapse button the adapter renders (`handleCollapse`) */
  collapse: () => PartAttrs;
  headline: () => PartAttrs;
  /** Holds the app's own row in place of the headline's, which drags the sheet too */
  customBar: () => PartAttrs;
  /** Holds the app's content, which scrolls when it doesn't fit. */
  content: () => PartAttrs;
}

type BottomSheetPart = keyof BottomSheetParts;
type BottomSheetWhen =
  | 'showsContent'
  | 'showsHeader'
  | 'showsBar'
  | 'showsCollapse'
  | 'showsHeadline'
  | 'showsCustomBar';

const surfaceSkeleton: PartNode<BottomSheetPart, BottomSheetWhen> = {
  part: 'surface',
  tag: 'div',
  when: 'showsContent',
  children: [
    {
      part: 'header',
      tag: 'div',
      when: 'showsHeader',
      children: [{ part: 'handle', tag: 'button' }],
    },
    {
      part: 'bar',
      tag: 'div',
      when: 'showsBar',
      children: [
        { part: 'collapse', tag: 'div', when: 'showsCollapse', content: true },
        { part: 'headline', tag: 'h2', when: 'showsHeadline', content: true },
      ],
    },
    { part: 'customBar', tag: 'div', when: 'showsCustomBar', content: true },
    { part: 'content', tag: 'div', content: true },
  ],
};

/** A standard bottom sheet: a place at the bottom of what holds it, which the sheet rises from */
export const bottomSheetSkeleton: PartNode<BottomSheetPart, BottomSheetWhen> = {
  part: 'root',
  tag: 'div',
  children: [surfaceSkeleton],
};

/**
 * A modal bottom sheet: a `<dialog>`. The parts inside render from opening until
 * `attachBottomSheet`'s `onClosed` (`showsContent`); a closed one is the empty `<dialog>`.
 */
export const bottomSheetModalSkeleton: PartNode<BottomSheetPart, BottomSheetWhen> = {
  part: 'root',
  tag: 'dialog',
  children: [surfaceSkeleton],
};

export interface BottomSheetApi extends Record<BottomSheetWhen, () => boolean> {
  parts: BottomSheetParts;
  modal: () => boolean;
  /** `bottomSheetModalSkeleton` or `bottomSheetSkeleton`, as it shows */
  skeleton: () => PartNode<BottomSheetPart, BottomSheetWhen>;
  /** Whether it has a drag handle, for `attachBottomSheet`; the header shows it (`showsHeader`). */
  showsHandle: () => boolean;
  /**
   * The height it is at: expanded where `detent` says so or it has only that height, and else its
   * lower one
   */
  detent: () => BottomSheetDetent;
  /** Whether a standard sheet is expanded to the top of its room, where its handle gives way */
  fullHeight: () => boolean;
  /**
   * Whether it is at its full height with its preview to go back to (`handleCollapse`), where the
   * collapse button shows: a sheet with one height has nowhere to collapse to.
   */
  collapsible: () => boolean;
  /**
   * Attach to the drag handle's `click`: expands the sheet from its lower height, or else lowers
   * a standard one to its preview and closes a modal one.
   */
  handleHandleClick: () => void;
  /** Attach to the collapse button's `click`: takes the sheet back to its preview. */
  handleCollapse: () => void;
  /** The collapse button, at a standard sheet's full height (`handleCollapse`) */
  collapseButton: () => InnerButton<'standard'>;
}

const NO_CONTENT: BottomSheetContent = { headline: false, bar: false };

/** A bottom sheet: its parts, its decisions, the height it is at, and its buttons' presses */
export function createBottomSheet(options: BottomSheetOptions): BottomSheetApi {
  const props = () => resolveProps(bottomSheetDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const modal = () => props().modal;
  const showsHandle = () => props().dragHandle;
  /** A modal sheet's parts render from opening until the closing motion ends. */
  const showsContent = () => !modal() || !!props().open || !!options.shown?.();
  const layout = () => options.layout?.();
  const offset = () => (showsHandle() ? layout()?.offset : undefined);
  const lower = (): BottomSheetDetent => (modal() ? 'partial' : 'preview');
  /** The `detent` last seen, to warn of the other variant's height once as it comes */
  let seen: BottomSheetDetent | undefined;
  const detent = (): BottomSheetDetent => {
    const asked = props().detent;
    if (asked !== seen) {
      seen = asked;
      if (asked !== undefined && asked !== 'expanded' && asked !== lower()) {
        console.warn(
          `[Rio] detent '${asked}' is a ${modal() ? 'standard' : 'modal'} bottom sheet's height:` +
            ` a ${modal() ? 'modal' : 'standard'} one is at '${lower()}' or 'expanded'.`,
        );
      }
    }
    return asked === 'expanded' || offset() === undefined ? 'expanded' : lower();
  };
  const fullHeight = () => !modal() && detent() === 'expanded' && !!layout()?.full;
  const showsHeadline = () => content().headline && !content().bar;
  const collapsible = () => fullHeight() && offset() !== undefined;
  const showsCollapse = () => collapsible() && !content().bar;
  /** Named by its headline while the headline renders */
  const labelled = () => showsHeadline() && showsContent();
  const ids = { headline: `${options.id}-headline` };

  return {
    parts: {
      root() {
        const { open, label, previewHeight } = props();
        const name = labelled() ? undefined : (label ?? options.messages().bottomSheet);
        const measured = layout();
        if (modal()) {
          return {
            class: 'rio-bottom-sheet',
            'aria-labelledby': labelled() ? ids.headline : undefined,
            'aria-label': name,
            'data-modal': '',
            'data-detent': detent(),
            style: partStyle({ '--rio-bottom-sheet-offset': px(offset()) }),
          };
        }
        return {
          class: 'rio-bottom-sheet',
          role: 'complementary',
          'aria-labelledby': labelled() ? ids.headline : undefined,
          'aria-label': name,
          'data-detent': detent(),
          'data-full': fullHeight() ? '' : undefined,
          'data-open': open ? '' : undefined,
          // Closed, it stays in the page, out of reach.
          inert: open ? undefined : '',
          style: partStyle({
            '--rio-bottom-sheet-preview': px(previewHeight),
            '--rio-bottom-sheet-offset': px(offset()),
            '--rio-bottom-sheet-room': px(measured?.room),
          }),
        };
      },
      surface: () => ({ class: BOTTOM_SHEET_CLASS.surface }),
      header: () => ({ class: BOTTOM_SHEET_CLASS.header }),
      handle() {
        const messages = options.messages();
        const at = detent();
        // What a press does: expand, lower a standard sheet, or close a modal one
        let name: string;
        if (at !== 'expanded') name = messages.expand;
        else if (modal()) name = messages.dismiss;
        else name = messages.collapse;
        return {
          class: `${BOTTOM_SHEET_CLASS.handle} rio-focus-ring`,
          type: 'button',
          'aria-label': name,
          // A standard sheet with one height has nowhere to go; at its full height, the collapse
          // button takes over.
          disabled: !modal() && offset() === undefined ? '' : undefined,
          inert: fullHeight() ? '' : undefined,
        };
      },
      bar: () => ({ class: BOTTOM_SHEET_CLASS.bar }),
      collapse: () => ({ class: BOTTOM_SHEET_CLASS.collapse }),
      headline: () => ({ class: 'rio-bottom-sheet__headline', id: ids.headline }),
      customBar: () => ({ class: BOTTOM_SHEET_CLASS.bar }),
      // Scrolled from its top, the content leaves a drag down to scrolling it.
      content: () => ({
        class: BOTTOM_SHEET_CLASS.content,
        'data-scrolled': options.scrolled?.() ? '' : undefined,
      }),
    },
    showsContent,
    showsHeader: () => showsContent() && showsHandle(),
    showsBar: () => showsContent() && (showsHeadline() || showsCollapse()),
    showsCollapse,
    showsHeadline,
    showsCustomBar: () => showsContent() && content().bar,
    modal,
    skeleton: () => (modal() ? bottomSheetModalSkeleton : bottomSheetSkeleton),
    showsHandle,
    detent,
    fullHeight,
    collapsible,
    handleHandleClick() {
      const at = detent();
      if (at !== 'expanded') options.onDetentChange('expanded');
      else if (modal()) options.onOpenChange(false);
      else if (offset() !== undefined) options.onDetentChange('preview');
    },
    handleCollapse() {
      if (!modal() && offset() !== undefined) options.onDetentChange('preview');
    },
    collapseButton: () => ({
      label: options.messages().collapse,
      variant: 'standard',
      icon: 'collapse-sheet',
    }),
  };
}
