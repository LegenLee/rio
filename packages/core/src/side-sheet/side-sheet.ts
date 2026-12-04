// The side sheet: a surface along the end edge of the window, for content that supplements the
// page's, as filters. Props, parts, and the close button's press.
//
// - Standard (`modal` off): it sits beside the content, which makes room for it as it opens, and
//   the page stays in reach. A landmark complementary to the page's content
//   (`role="complementary"`), named as the sheet is.
// - Modal: a `<dialog>` shown with `showModal()` (`attachSideSheet`), over a scrim, the rest of the
//   page inert until it closes.
// - Its header holds a back button (`backButton`), the headline, which names the sheet, and the
//   close button, which asks to close. Its actions go below the content, after a divider. Without
//   a headline, it is named by `messages.sideSheet`, unless the app names it.

import type { SheetMessages } from '../locale/messages';
import type { PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';

export interface SideSheetProps {
  /** Whether the sheet is shown. */
  open?: boolean;
  /** Over the content, above a scrim, rather than beside it. Defaults to false. */
  modal?: boolean;
  /** Shows a back button before the headline, for a sheet with more than one step. */
  backButton?: boolean;
}

export const sideSheetDefaults = {
  open: false,
  modal: false,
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
  /** Ids for the parts the sheet refers to, unique in the document. The adapter makes them. */
  ids: { headline: string };
  /** The close button asks to close the sheet. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
}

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
type SideSheetWhen = 'showsBack' | 'showsHeadline' | 'showsActions';

const panelSkeleton: PartNode<SideSheetPart, SideSheetWhen> = {
  part: 'panel',
  tag: 'div',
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
 * An open modal side sheet: a `<dialog>`. The parts inside render from opening until
 * `attachSideSheet`'s `onClosed`; a closed one is the empty `<dialog>`.
 */
export const modalSideSheetSkeleton: PartNode<SideSheetPart, SideSheetWhen> = {
  part: 'root',
  tag: 'dialog',
  children: [panelSkeleton],
};

export interface SideSheetApi extends Record<SideSheetWhen, () => boolean> {
  parts: SideSheetParts;
  modal: () => boolean;
  /** `modalSideSheetSkeleton` or `sideSheetSkeleton`, as it shows */
  skeleton: () => PartNode<SideSheetPart, SideSheetWhen>;
  /** Attach to the close button's `click`: asks to close. */
  handleClose: () => void;
}

const NO_CONTENT: SideSheetContent = { headline: false, actions: false };

export function createSideSheet(options: SideSheetOptions): SideSheetApi {
  const props = () => resolveProps(sideSheetDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const modal = () => props().modal;
  const showsHeadline = () => content().headline;
  const { ids } = options;

  return {
    parts: {
      root() {
        const { open } = props();
        return {
          class: 'rio-side-sheet',
          // A `<dialog>` is a dialog already.
          role: modal() ? undefined : 'complementary',
          'aria-labelledby': showsHeadline() ? ids.headline : undefined,
          'aria-label': showsHeadline() ? undefined : options.messages().sideSheet,
          'data-modal': modal() ? '' : undefined,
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
      content: () => ({ class: 'rio-side-sheet__content' }),
      actions: () => ({ class: 'rio-side-sheet__actions' }),
    },
    showsBack: () => props().backButton,
    showsHeadline,
    showsActions: () => content().actions,
    modal,
    skeleton: () => (modal() ? modalSideSheetSkeleton : sideSheetSkeleton),
    handleClose() {
      if (props().open) options.onOpenChange(false);
    },
  };
}
