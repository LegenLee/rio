// The side sheet: a surface along the end edge of the window, or its start one (`side`), for
// content that supplements the page's, as filters. Props, parts, and the close button's press.
//
// - Standard (`modal` off): it sits beside the content, which makes room for it as it opens, and
//   the page stays in reach. A landmark complementary to the page's content
//   (`role="complementary"`), named as the sheet is. The app's layout puts it before or after the
//   content; `side` says which, for the divider between them and the motion.
// - Modal: a `<dialog>` shown with `showModal()` (`attachSideSheet`), over a scrim, the rest of the
//   page inert until it closes.
// - Its header holds a back button (`backButton`), the headline, which names the sheet, and the
//   close button, which asks to close. Its actions go below the content, after a divider. Without
//   a headline, it is named by `messages.sideSheet`, unless the app names it.

import type { SheetMessages } from '../locale/messages';
import type { InnerButton, PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';

/** The edge the sheet is along, in the reading direction */
export const SIDE_SHEET_SIDES = ['start', 'end'] as const;
export type SideSheetSide = (typeof SIDE_SHEET_SIDES)[number];

export interface SideSheetProps {
  /** Whether the sheet is shown. */
  open?: boolean;
  /** Over the content, above a scrim, rather than beside it. Defaults to false. */
  modal?: boolean;
  /**
   * The edge it is along: a modal sheet, of the window; a standard one, of the layout, where the
   * app puts it before the content (`'start'`) or after it. Defaults to `'end'`.
   */
  side?: SideSheetSide;
  /** Shows a back button before the headline, for a sheet with more than one step. */
  backButton?: boolean;
}

export const sideSheetDefaults = {
  open: false,
  modal: false,
  side: 'end',
  backButton: false,
} satisfies Required<SideSheetProps>;

/** What the adapter has to put in the sheet, which only the adapter can see */
export interface SideSheetContent {
  headline: boolean;
  /** Buttons below the content */
  actions: boolean;
}

export interface SideSheetOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => SideSheetProps;
  /** Without it, the sheet has only its content and its buttons. */
  content?: () => SideSheetContent;
  messages: () => SheetMessages;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
  /** The close button asks to close the sheet. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
  /**
   * A modal sheet's: whether its panel still shows, closed, until the closing motion ends
   * (`attachSideSheet`'s `onClosed`), as the adapter keeps it. Without it, the panel shows while
   * `open`. A standard sheet's panel always shows.
   */
  shown?: () => boolean;
}

/**
 * The class the sheet's DOM behavior selects on (`interaction.ts`), as its parts write it: one
 * place for both.
 */
export const SIDE_SHEET_CLASS = {
  content: 'rio-side-sheet__content',
} as const;

/** The side sheet's markup, part by part. The skeletons say how the adapter nests them. */
export interface SideSheetParts {
  /** A modal sheet's `<dialog>`, or a standard sheet's element beside the content */
  root: () => PartAttrs;
  /** Holds the rest at the sheet's width, which a standard sheet's root opens to */
  panel: () => PartAttrs;
  /** The back button, the headline, and the close button */
  header: () => PartAttrs;
  /** Holds the back button the adapter renders */
  back: () => PartAttrs;
  headline: () => PartAttrs;
  /** Holds the close button the adapter renders, which asks to close (`handleClose`) */
  close: () => PartAttrs;
  /** Holds the app's content, which scrolls when it doesn't fit. */
  content: () => PartAttrs;
  /** Holds the buttons, below a divider */
  actions: () => PartAttrs;
}

type SideSheetPart = keyof SideSheetParts;
type SideSheetWhen = 'showsPanel' | 'showsBack' | 'showsHeadline' | 'showsActions';

const panelSkeleton: PartNode<SideSheetPart, SideSheetWhen> = {
  part: 'panel',
  tag: 'div',
  when: 'showsPanel',
  children: [
    {
      part: 'header',
      tag: 'div',
      children: [
        { part: 'back', tag: 'div', when: 'showsBack', content: true },
        { part: 'headline', tag: 'h2', when: 'showsHeadline', content: true },
        { part: 'close', tag: 'div', content: true },
      ],
    },
    { part: 'content', tag: 'div', content: true },
    { part: 'actions', tag: 'div', when: 'showsActions', content: true },
  ],
};

/** A standard side sheet: an element beside the content */
export const sideSheetSkeleton: PartNode<SideSheetPart, SideSheetWhen> = {
  part: 'root',
  tag: 'div',
  children: [panelSkeleton],
};

/**
 * A modal side sheet: a `<dialog>`. The parts inside render from opening until `attachSideSheet`'s
 * `onClosed` (`showsPanel`); a closed one is the empty `<dialog>`.
 */
export const sideSheetModalSkeleton: PartNode<SideSheetPart, SideSheetWhen> = {
  part: 'root',
  tag: 'dialog',
  children: [panelSkeleton],
};

export interface SideSheetApi extends Record<SideSheetWhen, () => boolean> {
  parts: SideSheetParts;
  modal: () => boolean;
  /** `sideSheetModalSkeleton` or `sideSheetSkeleton`, as it shows */
  skeleton: () => PartNode<SideSheetPart, SideSheetWhen>;
  /** Attach to the close button's `click`: asks to close. */
  handleClose: () => void;
  /** The back button, whose `click` the adapter reports */
  backButton: () => InnerButton<'standard'>;
  /** The close button, which asks to close (`handleClose`) */
  closeButton: () => InnerButton<'standard'>;
}

const NO_CONTENT: SideSheetContent = { headline: false, actions: false };

/** A side sheet: its parts, its decisions, and its buttons */
export function createSideSheet(options: SideSheetOptions): SideSheetApi {
  const props = () => resolveProps(sideSheetDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const modal = () => props().modal;
  const showsHeadline = () => content().headline;
  /** A modal sheet's panel renders from opening until the closing motion ends. */
  const showsPanel = () => !modal() || !!props().open || !!options.shown?.();
  /** Named by its headline while the headline renders */
  const labelled = () => showsHeadline() && showsPanel();
  const ids = { headline: `${options.id}-headline` };

  return {
    parts: {
      root() {
        const { open, side } = props();
        return {
          class: 'rio-side-sheet',
          // A `<dialog>` is a dialog already.
          role: modal() ? undefined : 'complementary',
          'aria-labelledby': labelled() ? ids.headline : undefined,
          'aria-label': labelled() ? undefined : options.messages().sideSheet,
          'data-modal': modal() ? '' : undefined,
          'data-side': side,
          // A standard sheet stays in the page, closed: out of reach then.
          'data-open': !modal() && open ? '' : undefined,
          inert: !modal() && !open ? '' : undefined,
        };
      },
      panel: () => ({ class: 'rio-side-sheet__panel' }),
      header: () => ({ class: 'rio-side-sheet__header' }),
      back: () => ({ class: 'rio-side-sheet__back' }),
      headline: () => ({ class: 'rio-side-sheet__headline', id: ids.headline }),
      close: () => ({ class: 'rio-side-sheet__close' }),
      content: () => ({ class: SIDE_SHEET_CLASS.content }),
      actions: () => ({ class: 'rio-side-sheet__actions' }),
    },
    showsPanel,
    showsBack: () => props().backButton,
    showsHeadline,
    showsActions: () => content().actions,
    modal,
    skeleton: () => (modal() ? sideSheetModalSkeleton : sideSheetSkeleton),
    handleClose() {
      if (props().open) options.onOpenChange(false);
    },
    backButton: () => ({ label: options.messages().back, variant: 'standard', icon: 'back' }),
    closeButton: () => ({ label: options.messages().close, variant: 'standard', icon: 'close' }),
  };
}
