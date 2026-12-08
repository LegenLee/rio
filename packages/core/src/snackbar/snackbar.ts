// M3 snackbars: a brief message at the bottom of the window, with an optional action and close
// button. Props and parts of the snackbar itself, and of the host that shows the app's snackbars
// one at a time (`queue.ts`, `interaction.ts`).
//
// - The snackbar is the inverse surface's box: the message, then the action, a text button, and
//   the close button, an icon button. A long action goes under the message (`actionOnNewLine`).
// - The host holds the snackbar in the top layer, at the bottom of the window, centered or at the
//   start edge, above the FABs, toolbars, and navigation bars under its place, and a status region
//   apart from it, which announces each message.

import type { SnackbarMessages } from '../locale/messages';
import type { InnerButton, PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';

export interface SnackbarProps {
  /** The action's label, such as "Undo": one text button after the message */
  action?: string;
  /** Adds a close button, after the action. */
  dismissible?: boolean;
  /** Puts the action under the message, for a label too long to sit beside it. */
  actionOnNewLine?: boolean;
}

export const snackbarDefaults = {
  dismissible: false,
  actionOnNewLine: false,
} satisfies Required<Omit<SnackbarProps, 'action'>>;

export interface SnackbarOptions {
  props: () => SnackbarProps;
  /** The close button's label, in the snackbar's language */
  messages: () => SnackbarMessages;
}

export interface SnackbarParts {
  /** The snackbar's box */
  root: () => PartAttrs;
  /** The message */
  supportingText: () => PartAttrs;
  /** Holds the action's text button and the close button. */
  actions: () => PartAttrs;
}

type SnackbarWhen = 'showsActions';

/** The message, then the buttons */
export const snackbarSkeleton: PartNode<keyof SnackbarParts, SnackbarWhen> = {
  part: 'root',
  tag: 'div',
  children: [
    { part: 'supportingText', tag: 'div', content: true },
    { part: 'actions', tag: 'div', when: 'showsActions', content: true },
  ],
};

export interface SnackbarApi extends Record<SnackbarWhen, () => boolean> {
  parts: SnackbarParts;
  /** Whether it has an action, a text button */
  showsAction: () => boolean;
  /** Whether it has a close button */
  showsDismiss: () => boolean;
  /** The action's text button, labeled with `action` */
  actionButton: () => InnerButton<'text'>;
  /** The close button, which dismisses the snackbar */
  closeButton: () => InnerButton<'standard'>;
}

/** A snackbar: its parts, its decisions, and its buttons */
export function createSnackbar(options: SnackbarOptions): SnackbarApi {
  const props = () => resolveProps(snackbarDefaults, options.props());
  const showsAction = () => !!props().action;
  const showsDismiss = () => props().dismissible;
  const showsActions = () => showsAction() || showsDismiss();

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-snackbar',
          'data-action-on-new-line': p.actionOnNewLine && showsAction() ? '' : undefined,
          'data-dismissible': showsDismiss() ? '' : undefined,
        };
      },
      supportingText: () => ({ class: 'rio-snackbar__supporting-text' }),
      actions: () => ({ class: 'rio-snackbar__actions' }),
    },
    showsAction,
    showsDismiss,
    actionButton: () => ({ label: props().action ?? '', variant: 'text' }),
    closeButton: () => ({ label: options.messages().dismiss, variant: 'standard', icon: 'close' }),
    showsActions,
  };
}

// The host

/**
 * Where the snackbar sits along the bottom of a window wider than compact: centered, or at the
 * start edge. In a compact window it spans the width.
 */
export const SNACKBAR_ALIGNS = ['center', 'start'] as const;
export type SnackbarAlign = (typeof SNACKBAR_ALIGNS)[number];

export interface SnackbarHostProps {
  /** Defaults to `'center'`. */
  align?: SnackbarAlign;
  /**
   * Space between the snackbar and what it sits above, in px: the bottom of the window, or what it
   * keeps clear of there, a FAB, a toolbar, a navigation bar, or `anchor`. Defaults to 12.
   */
  offset?: number;
  /**
   * What else the snackbar keeps clear of, besides Rio's FABs, toolbars, and navigation bars: an
   * element, or a selector for some, as a bar of the app's own at the bottom of the window. Where
   * one is under the snackbar's place, the snackbar sits above it.
   */
  anchor?: string | Element | null;
  /**
   * A key combination that moves the focus to a snackbar's buttons, such as `'Alt+G'`: modifiers
   * (`Alt`, `Ctrl`, `Meta`, `Shift`) and one key, joined by `+`. The modifiers held must be the
   * ones named, Shift too, as `'Shift+?'`. None by default: the app picks one its own keys leave
   * free, and tells people about it, as in its help.
   */
  shortcut?: string;
}

export const snackbarHostDefaults = {
  align: 'center',
  offset: 12,
} satisfies Required<Omit<SnackbarHostProps, 'anchor' | 'shortcut'>>;

/** Where the host places the snackbar, read as it does */
export interface SnackbarPlacement {
  offset: number;
  anchor: string | Element | null | undefined;
}

/** How far, in px, the snackbar is moved to clear what stays put on the screen */
export interface SnackbarClearance {
  /** Lifted off the bottom of the window, over what is under its place */
  lift: number;
  /** Kept off the window's start edge, beside a navigation rail there */
  start: number;
  /** Kept off the window's end edge */
  end: number;
}

export interface SnackbarHostOptions {
  props: () => SnackbarHostProps;
  /**
   * How far the snackbar is moved to clear what stays put on the screen, as `attachSnackbarHost`
   * reports it (`onClearanceChange`). None without it.
   */
  clearance?: () => SnackbarClearance;
}

export interface SnackbarHostParts {
  /** Holds the snackbar in the top layer: a manual popover, at the bottom of the window */
  root: () => PartAttrs;
  /**
   * A status region, visually hidden, that announces each message as its snackbar shows. It holds
   * the message `attachSnackbarHost` gives (`onAnnouncementChange`).
   */
  live: () => PartAttrs;
}

/** Holds the snackbar the adapter renders, a `createSnackbar` one or the app's own. */
export const snackbarHostSkeleton: PartNode<'root'> = { part: 'root', tag: 'div', content: true };

/** Apart from the snackbar, so it is in the page before a message arrives. */
export const snackbarLiveSkeleton: PartNode<'live'> = { part: 'live', tag: 'div', content: true };

export interface SnackbarHostApi {
  parts: SnackbarHostParts;
  /** Where the snackbar goes, with the defaults filled in, for `attachSnackbarHost` */
  placement: () => SnackbarPlacement;
}

const NO_CLEARANCE: SnackbarClearance = { lift: 0, start: 0, end: 0 };

/** A snackbar host: its parts, and where it places the snackbar */
export function createSnackbarHost(options: SnackbarHostOptions): SnackbarHostApi {
  const props = () => resolveProps(snackbarHostDefaults, options.props());

  return {
    parts: {
      root() {
        const p = props();
        const { lift, start, end } = options.clearance?.() ?? NO_CLEARANCE;
        // No clearance on a side writes nothing.
        return {
          class: 'rio-snackbar-host',
          popover: 'manual',
          'data-align': p.align,
          style: partStyle({
            '--rio-snackbar-offset': px(p.offset),
            '--rio-snackbar-lift': px(lift || undefined),
            '--rio-snackbar-clear-start': px(start || undefined),
            '--rio-snackbar-clear-end': px(end || undefined),
          }),
        };
      },
      live: () => ({ class: 'rio-snackbar-live', role: 'status' }),
    },
    placement() {
      const p = props();
      return { offset: p.offset, anchor: p.anchor };
    },
  };
}
