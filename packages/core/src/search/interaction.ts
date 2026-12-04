// The search's behavior in the DOM. The view is a `<dialog>` shown with `showModal()`: it sits in
// the top layer, and the rest of the page is inert. Built on `attachOverlay` (see "Overlays" in
// docs/conventions.md).
//
// - Opening moves the focus to the view's input, with the caret at the end, so typing goes on
//   there. Escape, the back button, or a click on the scrim closes it, and the browser gives the
//   focus back to where it was: the bar's field, when the view opened from it. When nothing had
//   it, as when the app opened the view, the bar's field takes it.
// - Docked, opening first scrolls the page, as little as it takes, to bring the bar into view with
//   room for 240px of suggestions below it. The view's bar lies over the page's bar, at its place
//   and width, and the suggestions
//   or results open 2px below it, at least 240px high where there is room, and at most as high as
//   leaves the whole view two thirds of the window's height, and 16px above its bottom edge,
//   scrolling past that. The
//   place is measured as the view opens and as the window changes size, and handed to the
//   stylesheet in `--rio-search-top`, `--rio-search-left`, `--rio-search-width`, and
//   `--rio-search-results-max`. A scrim covers the rest of the page. Full-screen, the view covers
//   the window.
// - Down in the input moves the focus to the first of the suggestions or results the arrow keys
//   reach, an item of a list, and Up there moves it back to the input. Tab and Shift+Tab go round
//   the view.
// - The page behind doesn't scroll while the view is open.
// - `onResultsChange` reports whether the view holds suggestions or results, as they come and go:
//   text, or something drawn or named, as an image with its `alt`, but not an empty list. A docked
//   view shows their container by it. `onAnnounceChange` reports when the status should
//   announce them: as they appear, and, when the view opens with them, a moment after, once the
//   status is in the page for assistive technology to hear it change.
// - `onCompactChange` reports whether the window is compact, narrower than 600px, as it changes,
//   for an adaptive search to show the view full-screen there.

import { breakpointQuery } from '../layout/breakpoints';
import { attachOverlay } from '../primitives/overlay/overlay';
import { attachScrimClick } from '../primitives/scrim/scrim';
import { lockScroll, unlockScroll } from '../primitives/scroll-lock/scroll-lock';
import { wrapTab } from '../primitives/tab-wrap/tab-wrap';
import { tabbablesIn } from '../utils/focus';
import { hasModifier } from '../utils/keyboard';

export interface SearchDomElements {
  /** The page's bar, which a docked view lies over */
  bar: HTMLElement;
  /** The bar's field, which takes the focus back when nothing else would */
  field: HTMLElement;
  /** The view, a `<dialog>` */
  view: HTMLDialogElement;
  /** The view's input */
  input: HTMLInputElement;
  /** What holds the suggestions or results */
  results: HTMLElement;
}

export interface SearchDomOptions {
  /** The view closes on its own: Escape, a click on the scrim. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
  /** Whether the view holds suggestions or results, as it changes, for `createSearch` */
  onResultsChange?: (shown: boolean) => void;
  /** Whether the status announces the suggestions or results now, for `createSearch` */
  onAnnounceChange?: (announcing: boolean) => void;
  /** Whether the window is compact, narrower than 600px, as it changes, for `createSearch` */
  onCompactChange?: (compact: boolean) => void;
}

export interface SearchDomHandle {
  /** Brings the view in line with `open`. Call it once attached, and whenever `open` changes. */
  sync(open: boolean): void;
  /** Call it after each render: the bar may have moved or changed size. */
  update(): void;
  /** Moves the focus to the input, with the caret at the end, as after the clear button. */
  focusInput(): void;
  detach(): void;
}

/** A compact window: narrower than 600px */
const COMPACT = breakpointQuery('compact');

/** The gap between a docked view's bar and its suggestions or results */
const DOCKED_GAP = 2;
/** The room a docked view keeps below its suggestions or results, to the window's edge */
const DOCKED_MARGIN = 16;
/** The least height of a docked view's suggestions or results, which opening makes room for */
const DOCKED_MIN = 240;
/** Suggestions or results without text: drawn, or named for assistive technology */
const DRAWN_OR_NAMED =
  'img, svg, picture, video, canvas, [role="img"], [aria-label], [aria-labelledby]';
/**
 * How long, in ms, the status waits after the view opens before it announces, so assistive
 * technology hears it change rather than appear: the Angular CDK's live announcer waits as long.
 */
const ANNOUNCE_DELAY = 100;

export function attachSearch(
  elements: SearchDomElements,
  options: SearchDomOptions,
): SearchDomHandle {
  const { bar, field, view, input, results } = elements;
  const document = view.ownerDocument;
  const window = document.defaultView!;

  const close = () => options.onOpenChange(false);
  const overlay = attachOverlay(view, { mode: 'modal', onClose: close });
  const scrim = attachScrimClick(view, { covered: () => overlay.covered(), onClick: close });

  // Whether the window is compact or wider
  const compact = window.matchMedia(COMPACT);
  const onCompactChange = () => options.onCompactChange?.(compact.matches);
  compact.addEventListener('change', onCompactChange);
  onCompactChange();

  // Where a docked view goes: over the bar, as the page shows it under the scrim

  /**
   * Brings a docked view's bar into view, with room for the suggestions or results below it, by
   * scrolling as little as it takes, at once.
   */
  const reveal = () => {
    if (view.dataset.layout !== 'docked') return;
    const kept = bar.style.scrollMarginBottom;
    bar.style.scrollMarginBottom = `${DOCKED_GAP + DOCKED_MIN + DOCKED_MARGIN}px`;
    bar.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    bar.style.scrollMarginBottom = kept;
  };

  const place = () => {
    const rect = bar.getBoundingClientRect();
    const height = window.innerHeight;
    const most = Math.max(
      0,
      Math.min(
        (height * 2) / 3 - rect.height - DOCKED_GAP,
        height - rect.bottom - DOCKED_GAP - DOCKED_MARGIN,
      ),
    );
    view.style.setProperty('--rio-search-top', `${rect.top}px`);
    view.style.setProperty('--rio-search-left', `${rect.left}px`);
    view.style.setProperty('--rio-search-width', `${rect.width}px`);
    view.style.setProperty('--rio-search-results-max', `${most}px`);
  };

  // Suggestions and results, and their announcement

  const holdsResults = () =>
    (results.textContent ?? '').trim() !== '' || !!results.querySelector(DRAWN_OR_NAMED);
  let shown: boolean | undefined;
  let announcing = false;
  /** Whether the status waits, after the view opened, before it announces */
  let waiting = false;
  let wait: ReturnType<typeof setTimeout> | undefined;
  const announce = (next: boolean) => {
    if (next === announcing) return;
    announcing = next;
    options.onAnnounceChange?.(next);
  };
  const check = () => {
    const next = holdsResults();
    if (next !== shown) {
      shown = next;
      options.onResultsChange?.(next);
    }
    if (!waiting) announce(view.open && next);
  };
  const mutations = new MutationObserver(check);
  mutations.observe(results, { childList: true, subtree: true, characterData: true });
  check();

  // Keys: Down from the input to the suggestions or results, Up back from the first of them

  /** The first element the arrow keys reach among the suggestions or results */
  const first = () =>
    results.querySelector<HTMLElement>('[data-list-focus]') ?? tabbablesIn(results)[0] ?? null;
  const onInputKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown' || event.defaultPrevented) return;
    if (hasModifier(event) || event.shiftKey) return;
    const target = first();
    if (!target) return;
    event.preventDefault();
    target.focus();
  };
  // Capturing, so this comes before a list's own Up, which would wrap around to its last item.
  const onResultsKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' || hasModifier(event) || event.shiftKey) return;
    if (document.activeElement !== first()) return;
    event.preventDefault();
    event.stopPropagation();
    input.focus();
  };
  const onKeydown = (event: KeyboardEvent) => wrapTab(view, event);

  input.addEventListener('keydown', onInputKeydown);
  results.addEventListener('keydown', onResultsKeydown, { capture: true });
  view.addEventListener('keydown', onKeydown);

  const focusInput = () => {
    input.focus();
    const end = input.value.length;
    input.setSelectionRange(end, end);
  };

  /** Whether nothing had the focus as the view opened, so the bar's field takes it back */
  let fromNowhere = false;

  /** Whether this search holds a lock on the page's scroll: from opening until it closes */
  let locked = false;
  const settle = () => {
    clearTimeout(wait);
    waiting = false;
    window.removeEventListener('resize', place);
    if (locked) {
      locked = false;
      unlockScroll(document);
    }
  };

  return {
    sync(open) {
      if (open && !view.open) {
        const active = document.activeElement;
        fromNowhere = !active || active === document.body;
        reveal();
        place();
        overlay.show();
        if (!locked) {
          locked = true;
          lockScroll(document);
        }
        window.addEventListener('resize', place);
        results.scrollTop = 0;
        focusInput();
        // The status announces a moment after the view opens, once it is in the page.
        announce(false);
        waiting = true;
        clearTimeout(wait);
        wait = setTimeout(() => {
          waiting = false;
          check();
        }, ANNOUNCE_DELAY);
      } else if (!open) {
        // It may have closed on its own already.
        if (view.open) {
          overlay.hide();
          const active = document.activeElement;
          if (fromNowhere && (!active || active === document.body)) field.focus();
        }
        settle();
        announce(false);
      }
    },
    update() {
      if (view.open) place();
    },
    focusInput,
    detach() {
      settle();
      compact.removeEventListener('change', onCompactChange);
      input.removeEventListener('keydown', onInputKeydown);
      results.removeEventListener('keydown', onResultsKeydown, { capture: true });
      view.removeEventListener('keydown', onKeydown);
      mutations.disconnect();
      scrim.detach();
      overlay.detach();
    },
  };
}
