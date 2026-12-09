// The date picker's behavior in the DOM.
//
// The calendar (`attachCalendar`):
// - In the grid, the keys `createCalendar` reads move the focus from day to day, into the months
//   around when they get there. Enter chooses the day and confirms it, as OK does; Space and a
//   click choose it. Shift+M and Shift+Y focus the month and the year buttons.
// - In a list of months or years, the arrow keys move between the options (left and right too in
//   the grid of years), and Home and End go to the ends.
// - After the adapter shows another month or list, the focus goes to the date it moved to, or, when
//   the element with it went away, to the date or option that takes the focus there.
// - A list scrolls to the month or year shown as it appears.
// - A day that keeps the focus in a month gone out of reach, as the months turn under a swipe,
//   gives it to the date that takes it.
//
// The modal calendar's months (`attachMonthPages`), side by side, the month shown between the ones
// before and after it:
// - They scroll one at a time, under a swipe or a trackpad, snapping (`primitives/snap-scroll`). As
//   they move, the month most in view is reported (`onInViewChange`), for the header to name it:
//   the next month's name as more than half of it shows.
// - Coming to rest on the month before or after, they ask to turn to it (`onTurn`, `goMonths`), and
//   once the months around the new one render, the new one is in view at once, where it was.
// - The arrows turn the months smoothly, as a swipe would, and at once under reduced motion. An
//   arrow pressed while a turn slides ends that turn at once and slides on from there, so every
//   press counts, however quick. A turn past the months beside goes at once, with those on their
//   way.
// - A month shown some other way, as the keys move into it, comes into view at once; a turn that
//   was sliding then slides on from it.
//
// The range calendar (`attachRangeCalendar`):
// - The keys in its grids work as in the month calendar's, from month to month. Enter chooses the
//   day, and confirms the range when that ends it.
// - As the months first get their size, they scroll to the month of the date that takes the focus.
// - As the months scroll near the first or the last month rendered, it reports that end, for more
//   months. Months added above leave the ones in view where they were.
// - As the months scroll, and as the calendar changes size, it reports the first and the last month
//   in view (`onInViewChange`), for those near them to render their days.
// - A day that takes the focus some other way than by the keys, as a press on an unavailable day
//   does, becomes the date that takes the focus, so its month stays rendered.
// - After the adapter renders, the focus goes to the date the keys moved it to, or comes back to
//   the date that takes it when the element with it went away.
//
// The dialogs, for a date and for a range (`attachDatePickerDialog`), as a dialog (`attachDialog`):
// - Opening, the focus goes to the date that takes it in the calendar, or the first text field.
// - Switching between the calendar and the text input, the focus goes into the one shown.
// - When a render takes away the element with the focus, as the calendar shown changes between
//   basic and full-screen, the focus comes back to the date that takes it, or the first text field.
//
// The docked picker's calendar (`attachDatePickerMenu`):
// - It shows below the field, or above it without room there, in the top layer. It is a manual
//   popover, so a press on the field while it is open, to type, leaves it open.
// - A press outside the field and the calendar, the focus leaving both, and Escape close it.
// - Opened from the keyboard, the focus goes to the date that takes it in the calendar. Closing
//   with the focus in the calendar gives it back to the field.

import { attachDialog, type DialogDomHandle, type DialogDomOptions } from '../dialog/interaction';
import {
  attachAnchoredPosition,
  type AnchoredPlacement,
} from '../primitives/anchored-position/anchored-position';
import { isRtl } from '../primitives/direction/direction';
import { attachOverlay } from '../primitives/overlay/overlay';
import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { attachSnapScroll } from '../primitives/snap-scroll/snap-scroll';
import { hasModifier } from '../utils/keyboard';
import { DATE_PICKER_CLASS, type CalendarApi } from './date-picker';
import type { RangeCalendarApi } from './date-range-picker';
import { clamp } from '../utils/number';
import { focusIsNowhere } from '../primitives/focus/focus';

/**
 * A key on a day in a grid, for either calendar: Enter confirms the day, unless it is unavailable,
 * and the keys that move the focus give the date they move it to, which the caller focuses. A key
 * that stays on the date, as Home on the 1st or a step past `min`, gives none: it renders nothing,
 * so no `sync()` would take back the caller's flag that the focus moves, and a later one would pull
 * the focus here.
 */
const dayKeyTarget = (
  event: KeyboardEvent,
  date: string,
  root: HTMLElement,
  calendar: Pick<CalendarApi, 'keyTarget' | 'isDisabled'>,
  onConfirm: (date: string) => void,
): string | undefined => {
  if (event.key === 'Enter') {
    event.preventDefault();
    if (!calendar.isDisabled(date)) onConfirm(date);
    return undefined;
  }
  const next = calendar.keyTarget(event.key, event.shiftKey, date, isRtl(root));
  if (!next) return undefined;
  event.preventDefault();
  return next === date ? undefined : next;
};

export interface CalendarDomOptions {
  calendar: () => Pick<CalendarApi, 'keyTarget' | 'focusDate' | 'isDisabled'>;
  /** The date that takes the focus in the grid */
  focused: () => string;
  /** Enter on a day: it is chosen and confirmed. */
  onConfirm: (date: string) => void;
}

export interface CalendarDomHandle {
  /**
   * Call it after each render: the focus follows the keys, or comes back after a change of view.
   */
  sync(): void;
  /** Focuses the date that takes the focus, or the option shown in a list. */
  focus(): void;
  detach(): void;
}

/**
 * `root` is the calendar's root. It finds the days, the list of months or years, and the month and
 * the year buttons by what the calendar's parts write on them (`data-date`, `data-list`,
 * `rio-date-picker__menu-button`). Call `sync()` after each render.
 */
export function attachCalendar(root: HTMLElement, options: CalendarDomOptions): CalendarDomHandle {
  const document = root.ownerDocument;
  /** The keys moved the focus, and the element to take it may render only now. */
  let moving = false;
  /** The focus was in the calendar, so it comes back when its element goes away. */
  let inside = root.contains(document.activeElement);
  /** The list last scrolled to its shown option */
  let scrolled: Element | null = null;

  const target = () =>
    root.querySelector<HTMLElement>(`[data-date="${options.focused()}"]:not([data-outside])`) ??
    root.querySelector<HTMLElement>('[data-list] [tabindex="0"]');
  // The modal's months put the one shown in view themselves; elsewhere, the browser brings it in.
  const focus = () => {
    const element = target();
    element?.focus({ preventScroll: !!element.closest('[data-current]') });
  };

  const listKey = (event: KeyboardEvent, option: HTMLElement) => {
    const all = [...root.querySelectorAll<HTMLElement>('[data-list] button')];
    const at = all.indexOf(option);
    const columns =
      root.querySelector('[data-list="years"]') && option.dataset.year ? columnsOf(all) : 1;
    const rtl = isRtl(root) ? -1 : 1;
    const step: Record<string, number> = {
      ArrowDown: columns,
      ArrowUp: -columns,
      ...(columns > 1 ? { ArrowRight: rtl, ArrowLeft: -rtl } : {}),
      Home: -at,
      End: all.length - 1 - at,
    };
    const by = step[event.key];
    if (by === undefined) return;
    event.preventDefault();
    all[clamp(at + by, 0, all.length - 1)]?.focus();
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event)) return;
    const element = event.target as HTMLElement;
    if (event.shiftKey && (event.key === 'M' || event.key === 'Y')) {
      const button = root.querySelectorAll<HTMLElement>(`.${DATE_PICKER_CLASS.menuButton}`);
      const choice = event.key === 'M' ? button[0] : button[button.length - 1];
      if (choice) {
        event.preventDefault();
        choice.focus();
      }
      return;
    }
    if (element.closest('[data-list]')) {
      listKey(event, element);
      return;
    }
    const date = element.dataset.date;
    if (!date) return;
    const next = dayKeyTarget(event, date, root, options.calendar(), options.onConfirm);
    if (!next) return;
    moving = true;
    options.calendar().focusDate(next);
  };
  const onFocusIn = () => (inside = true);
  const onFocusOut = (event: FocusEvent) => {
    // A day in a month gone out of reach, beside the one shown, loses the focus without its going
    // anywhere: it stays inside, to be given back.
    if (!event.relatedTarget && (event.target as Element).closest('[inert]')) return;
    if (!root.contains(event.relatedTarget as Node | null)) inside = false;
  };

  root.addEventListener('keydown', onKeydown);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);

  return {
    sync() {
      const active = document.activeElement;
      // A month gone out of reach, beside the one shown, loses its focus too.
      const lost = focusIsNowhere(document) || !!active?.closest('[inert]');
      const held = !!active && root.contains(active);
      if (moving || ((inside || held) && lost)) focus();
      moving = false;
      const list = root.querySelector<HTMLElement>('[data-list]');
      if (list && list !== scrolled) {
        const shown = list.querySelector<HTMLElement>('[data-selected]');
        if (shown) list.scrollTop = shown.offsetTop - (list.clientHeight - shown.offsetHeight) / 2;
      }
      scrolled = list;
    },
    focus,
    detach() {
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
    },
  };
}

export interface MonthPagesDomOptions {
  /** As the months move, the one most in view, counted from the month shown: -1, 0, or 1 */
  onInViewChange: (offset: number) => void;
  /** The months came to rest on another: show it, as `goMonths` does. */
  onTurn: (months: number) => void;
}

export interface MonthPagesDomHandle {
  /** Call it after each render: the month shown comes into view at once, unless it is moving. */
  sync(): void;
  /**
   * Turns by `months`: to the month before or after smoothly, as a swipe would, or at once under
   * reduced motion; further, at once.
   */
  turn(months: number): void;
  detach(): void;
}

/** Follows the modal calendar's months, `CalendarParts`' `pages`, each a grid. */
export function attachMonthPages(
  pages: HTMLElement,
  options: MonthPagesDomOptions,
): MonthPagesDomHandle {
  /** The grid of the month shown, as it was last put in view */
  let placed: Element | undefined;
  /** The months an arrow's turn slides over, until it rests */
  let sliding = 0;
  /** Turns that wait for the months around the new one to render */
  let queued = 0;
  const shown = () => [...pages.children].findIndex((page) => page.hasAttribute('data-current'));

  const snap = attachSnapScroll(pages, {
    axis: 'x',
    onIndexChange: (index) => options.onInViewChange(index - shown()),
    onSettle: () => {
      sliding = 0;
      const offset = (snap.index ?? shown()) - shown();
      if (offset) options.onTurn(offset);
    },
    onResize: () => place(true),
  });

  const turn = (months: number) => {
    if (Math.abs(months) !== 1) {
      // Past the months beside: at once, with the turns on their way.
      const by = sliding + queued + months;
      sliding = 0;
      queued = 0;
      options.onTurn(by);
      return;
    }
    if (sliding) {
      // The turn on its way ends at once, and this one follows it, from the month it shows.
      const on = sliding;
      sliding = 0;
      queued += months;
      options.onTurn(on);
      return;
    }
    const target = shown() + months;
    if (target < 0 || target >= snap.count() || prefersReducedMotion()) {
      options.onTurn(months);
      return;
    }
    sliding = months;
    snap.scrollTo(target, true);
  };

  /** The month shown, in view at once: when it changed, or the months' size did */
  const place = (force = false) => {
    const index = shown();
    if (index < 0 || !snap.itemLength()) return;
    // A finger on the months leads.
    if (snap.moving && snap.driver === 'person') return;
    const page = pages.children[index];
    if (page !== placed || force) {
      // Shown some other way while a turn slid, as by the keys: the turn goes on from here.
      if (page !== placed && sliding) {
        queued += sliding;
        sliding = 0;
      }
      placed = page;
      snap.scrollTo(index, false);
    }
    if (queued && !sliding) {
      const by = queued > 0 ? 1 : -1;
      queued -= by;
      turn(by);
    }
  };
  place();

  return {
    sync: () => place(),
    turn,
    detach: () => snap.detach(),
  };
}

export interface RangeCalendarDomOptions {
  calendar: () => Pick<RangeCalendarApi, 'keyTarget' | 'focusDate' | 'isDisabled'>;
  /** The date that takes the focus */
  focused: () => string;
  /** Enter on a day: it is chosen, and confirms the range it ends. */
  onConfirm: (date: string) => void;
  /** The months scrolled near the first or the last month rendered (`RangeCalendarApi.extend`). */
  onEdge: (edge: 'start' | 'end') => void;
  /**
   * The first and the last month in view, `YYYY-MM`, as they change, for `RangeCalendarProps`'
   * `inView`; none once detached.
   */
  onInViewChange: (inView: { first: string; last: string } | undefined) => void;
}

/**
 * `root` is the range calendar's root. It scrolls the months (`rio-date-picker__months`), and finds
 * each month and each day by what the range calendar's parts write on them (`data-month`,
 * `data-date`). Call `sync()` after each render.
 */
export function attachRangeCalendar(
  root: HTMLElement,
  options: RangeCalendarDomOptions,
): CalendarDomHandle {
  const document = root.ownerDocument;
  const viewport = () => root.querySelector<HTMLElement>(`.${DATE_PICKER_CLASS.months}`);
  /** The keys moved the focus, and the element to take it may render only now. */
  let moving = false;
  /** The focus was in the calendar, so it comes back when its element goes away. */
  let inside = false;
  /** Whether the months have scrolled to the one they open on */
  let placed = false;
  /** The first month as more were asked for above it, and where it was then */
  let anchor: { element: HTMLElement; top: number } | undefined;
  /** The last end asked for, with the months rendered then, so each is asked for once */
  let asked = '';
  /** The months in view it reported last */
  let inView = '';

  const target = () => root.querySelector<HTMLElement>(`[data-date="${options.focused()}"]`);
  const focus = () => target()?.focus();

  const place = () => {
    const months = viewport();
    if (placed || !months?.clientHeight) return;
    placed = true;
    const month = target()?.closest<HTMLElement>('[data-month]');
    if (month) months.scrollTop = month.offsetTop;
  };
  /** Reports the first and the last month in view, found by halves, as the months are in order. */
  const reportInView = (months: HTMLElement, all: ArrayLike<HTMLElement>) => {
    // Without a layout, as while hidden, nothing is in view.
    if (!all.length || !months.clientHeight) return;
    const top = months.scrollTop;
    const bottom = top + months.clientHeight;
    /** The first month that ends below `y` */
    const at = (y: number) => {
      let low = 0;
      let high = all.length - 1;
      while (low < high) {
        const middle = (low + high) >> 1;
        const month = all[middle]!;
        if (month.offsetTop + month.offsetHeight > y) high = middle;
        else low = middle + 1;
      }
      return all[low]!;
    };
    const first = at(top).dataset.month!;
    const last = at(Math.max(top, bottom - 1)).dataset.month!;
    if (`${first} ${last}` === inView) return;
    inView = `${first} ${last}`;
    options.onInViewChange({ first, last });
  };
  const check = () => {
    const months = viewport();
    if (!placed || !months) return;
    const all = months.querySelectorAll<HTMLElement>('[data-month]');
    reportInView(months, all);
    const first = all[0];
    const rendered = `${first?.dataset.month} ${all[all.length - 1]?.dataset.month}`;
    const near = months.clientHeight;
    const edge =
      months.scrollTop < near
        ? 'start'
        : months.scrollHeight - months.scrollTop - months.clientHeight < near
          ? 'end'
          : undefined;
    if (!edge || asked === `${edge} ${rendered}`) return;
    asked = `${edge} ${rendered}`;
    if (edge === 'start' && first) anchor = { element: first, top: first.offsetTop };
    options.onEdge(edge);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event)) return;
    const date = (event.target as HTMLElement).dataset.date;
    if (!date) return;
    const next = dayKeyTarget(event, date, root, options.calendar(), options.onConfirm);
    if (!next) return;
    moving = true;
    options.calendar().focusDate(next);
  };
  const onFocusIn = (event: FocusEvent) => {
    inside = true;
    const date = (event.target as HTMLElement).dataset?.date;
    if (date && date !== options.focused()) options.calendar().focusDate(date);
  };
  const onFocusOut = (event: FocusEvent) => {
    if (!root.contains(event.relatedTarget as Node | null)) inside = false;
  };
  // `scroll` doesn't bubble; the months' scroll reaches the root while capturing.
  const onScroll = () => check();
  const resize = new ResizeObserver(() => {
    place();
    check();
  });

  root.addEventListener('keydown', onKeydown);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  root.addEventListener('scroll', onScroll, { capture: true, passive: true });
  resize.observe(root);

  return {
    sync() {
      const months = viewport();
      if (anchor && months && anchor.element.isConnected) {
        months.scrollTop += anchor.element.offsetTop - anchor.top;
      }
      anchor = undefined;
      place();
      if (moving || (inside && focusIsNowhere(document))) focus();
      moving = false;
      check();
    },
    focus,
    detach() {
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      root.removeEventListener('scroll', onScroll, { capture: true });
      resize.disconnect();
      if (inView) options.onInViewChange(undefined);
    },
  };
}

export type DatePickerDialogDomOptions = Pick<
  DialogDomOptions,
  'onOpenChange' | 'onClosed' | 'onCompactChange'
>;

/**
 * A date picker's or a range picker's dialog: a dialog (`attachDialog`) whose focus follows what it
 * shows. Call `update()` after each render.
 */
export function attachDatePickerDialog(
  root: HTMLDialogElement,
  options: DatePickerDialogDomOptions,
): DialogDomHandle {
  const document = root.ownerDocument;
  /** The mode shown since the dialog opened, as the root renders it (`data-mode`) */
  let shown: string | undefined;
  /**
   * The element in the dialog that last took the focus. When a render takes it away, the browser
   * drops the focus, and it comes back.
   */
  let focused: Element | undefined;

  /**
   * The date that takes the focus in the calendar, or the option shown in its list, or in the text
   * input, the first text field
   */
  const target = () =>
    root.dataset.mode === 'input'
      ? root.querySelector<HTMLElement>('input')
      : root.querySelector<HTMLElement>(`.${DATE_PICKER_CLASS.calendar} [tabindex="0"]`);
  const dialog = attachDialog(root, { ...options, initialFocus: target });

  const onFocusIn = (event: FocusEvent) => (focused = event.target as Element);
  root.addEventListener('focusin', onFocusIn);

  return {
    sync(open) {
      dialog.sync(open);
      if (open) {
        shown ??= root.dataset.mode;
      } else {
        shown = undefined;
        focused = undefined;
      }
    },
    update() {
      dialog.update();
      if (!root.open) return;
      const dropped = !!focused && !focused.isConnected && focusIsNowhere(document);
      if (root.dataset.mode !== shown || dropped) target()?.focus();
      shown = root.dataset.mode;
    },
    dismiss: () => dialog.dismiss(),
    detach() {
      root.removeEventListener('focusin', onFocusIn);
      dialog.detach();
    },
  };
}

/** How many options sit in the first row of a grid of them */
const columnsOf = (options: HTMLElement[]) => {
  const top = options[0]?.getBoundingClientRect().top;
  const count = options.findIndex((option) => option.getBoundingClientRect().top !== top);
  return count > 0 ? count : 1;
};

/** The calendar's place: below the field, or above it without room there */
const BELOW_OR_ABOVE: AnchoredPlacement = { side: 'bottom', align: 'start', fallbacks: ['top'] };

export interface DatePickerMenuDomOptions {
  /** Whether the opening came from the keyboard (`DatePickerApi.focusOnOpen`) */
  focusOnOpen: () => boolean;
  /** Asks to close the calendar, with `false`: a press outside, the focus leaving, or Escape. */
  onOpenChange: (open: boolean) => void;
}

export interface DatePickerMenuDomHandle {
  /**
   * Brings the calendar in line with `open`. Call it once attached, and whenever `open` changes.
   */
  sync(open: boolean): void;
  detach(): void;
}

/**
 * `root` holds the field and the calendar, `menu`. The calendar is placed against the field's
 * frame, and the field's input gets the focus back.
 */
export function attachDatePickerMenu(
  root: HTMLElement,
  menu: HTMLElement,
  options: DatePickerMenuDomOptions,
): DatePickerMenuDomHandle {
  const document = root.ownerDocument;
  const overlay = attachOverlay(menu, {
    mode: 'manual',
    onClose: () => options.onOpenChange(false),
  });
  // Stays attached while closed, so a closing animation keeps its place.
  const anchored = attachAnchoredPosition(menu, {
    anchor: () => root.querySelector<HTMLElement>('.rio-text-field__frame'),
    placement: () => BELOW_OR_ABOVE,
  });
  const isOpen = () => menu.matches(':popover-open');
  // The adapter may take the calendar's content away before it closes it, and the focus goes
  // nowhere then. Only the focus moving to another element counts as leaving.
  /** Whether the focus is in the calendar, kept from its events */
  let inside = false;
  const onMenuFocusIn = () => (inside = true);
  const onMenuFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && !menu.contains(next)) inside = false;
  };

  // A press outside leaves the focus where the press puts it.
  const onPointerDown = (event: PointerEvent) => {
    if (!isOpen() || root.contains(event.target as Node)) return;
    inside = false;
    options.onOpenChange(false);
  };
  const onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    // Only to somewhere else on the page: the focus going nowhere, as on a press on the calendar's
    // background, leaves it open.
    if (isOpen() && next && !root.contains(next)) options.onOpenChange(false);
  };
  document.addEventListener('pointerdown', onPointerDown, { capture: true });
  root.addEventListener('focusout', onFocusOut);
  menu.addEventListener('focusin', onMenuFocusIn);
  menu.addEventListener('focusout', onMenuFocusOut);

  return {
    sync(open) {
      if (open && !isOpen()) {
        // Without a source: the calendar follows the field in the tab order as it does in the page,
        // so Tab from its last button leaves the picker, and closes it.
        overlay.show();
        anchored.update();
        if (options.focusOnOpen()) {
          menu.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus();
        }
      } else if (!open && isOpen()) {
        const hadFocus = inside || menu.contains(document.activeElement);
        inside = false;
        overlay.hide();
        if (hadFocus) root.querySelector<HTMLElement>('.rio-text-field__input')?.focus();
      }
    },
    detach() {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      root.removeEventListener('focusout', onFocusOut);
      menu.removeEventListener('focusin', onMenuFocusIn);
      menu.removeEventListener('focusout', onMenuFocusOut);
      overlay.detach();
      anchored.detach();
    },
  };
}
