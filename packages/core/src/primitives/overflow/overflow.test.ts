import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { attachOverflow, type OverflowHandle, type OverflowOptions } from './overflow';

// The rules the stylesheet pairs with the primitive (`base/overflow.css`): an item that went into
// the menu leaves the layout, and the indicator shows only while some have.
beforeAll(() => {
  const style = document.head.appendChild(document.createElement('style'));
  style.textContent = `
    [data-overflowed] { display: none !important; }
    :not([data-overflowing]) > .indicator { display: none; }
  `;
});

const ITEM = 50;
const MARGIN = 2;
const GAP = 8;
const PADDING = 10;
const INDICATOR = 40;
/** What five items need along a row: their boxes and margins, the gaps, and the padding */
const FIVE = 5 * (ITEM + 2 * MARGIN) + 4 * GAP + 2 * PADDING;

let handle: OverflowHandle | undefined;
let container: HTMLElement;
let items: HTMLElement[];
let indicator: HTMLElement;
/** How many items showed, at each report of `onOverflowedChange`, in order */
let counts: number[];

interface Setup extends Partial<
  Omit<OverflowOptions, 'items' | 'indicator' | 'onOverflowedChange'>
> {
  /** The container's length along the axis, or none to take its content's */
  length?: number;
  /** Puts the last two items in a `display: contents` wrapper. */
  wrap?: boolean;
}

/** A row, or a column, of five items 50px long with 2px margins, and the indicator at the end */
const setup = ({ length, wrap = false, ...options }: Setup = {}) => {
  const vertical = options.axis?.() === 'vertical';
  container = document.createElement('div');
  container.style.cssText = `
    display: ${length === undefined ? 'inline-flex' : 'flex'};
    flex-direction: ${vertical ? 'column' : 'row'};
    align-items: start;
    gap: ${GAP}px;
    padding: ${PADDING}px;
    box-sizing: border-box;
    ${length === undefined ? '' : `${vertical ? 'block' : 'inline'}-size: ${length}px;`}
  `;
  const lengthwise = vertical ? 'block' : 'inline';
  const across = vertical ? 'inline' : 'block';
  items = Array.from({ length: 5 }, () => {
    const item = document.createElement('div');
    item.style.cssText = `flex: none; ${lengthwise}-size: ${ITEM}px; ${across}-size: 20px;
      margin-${lengthwise}: ${MARGIN}px;`;
    return item;
  });
  const wrapper = document.createElement('span');
  wrapper.style.display = 'contents';
  wrapper.append(...items.slice(3));
  container.append(...items.slice(0, 3), ...(wrap ? [wrapper] : items.slice(3)));
  indicator = container.appendChild(document.createElement('div'));
  indicator.className = 'indicator';
  indicator.style.cssText = `flex: none; ${lengthwise}-size: ${INDICATOR}px; ${across}-size: 20px;`;
  document.body.append(container);
  counts = [];
  handle = attachOverflow(container, {
    items: () => items,
    indicator: () => indicator,
    onOverflowedChange: (gone) => {
      counts.push(items.length - gone.length);
      // As the adapter renders it on the container
      container.toggleAttribute('data-overflowing', gone.length > 0);
    },
    ...options,
  });
};

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
/** How many items are in the row, from the first */
const shown = () => items.filter((item) => !item.hasAttribute('data-overflowed')).length;
const overflowing = () => container.hasAttribute('data-overflowing');
/** Sets the container's length, and waits for the count to follow. */
const resize = async (length: number, expected: number) => {
  container.style.inlineSize = `${length}px`;
  await vi.waitFor(() => expect(counts.at(-1)).toBe(expected));
};

afterEach(() => {
  handle?.detach();
  handle = undefined;
  container?.remove();
});

describe('attachOverflow', () => {
  test('every item fits: none goes, and it reports them all', async () => {
    setup({ length: 400 });
    await nextFrame();
    expect(counts).toEqual([5]);
    expect(handle!.overflowed).toEqual([]);
    expect(shown()).toBe(5);
    expect(overflowing()).toBe(false);
    expect(getComputedStyle(indicator).display).toBe('none');
  });

  test('what the items need counts their margins, the gaps, and the padding', async () => {
    expect(FIVE).toBe(322);
    setup({ length: FIVE });
    await nextFrame();
    expect(counts).toEqual([5]);
    // A pixel short: the last item goes, and the indicator takes its place.
    await resize(FIVE - 1, 4);
    expect(shown()).toBe(4);
    expect(items[4]!.hasAttribute('data-overflowed')).toBe(true);
    expect(overflowing()).toBe(true);
    expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth);
    await resize(FIVE, 5);
    expect(overflowing()).toBe(false);
  });

  test("under a CSS zoom, counts in the container's px", async () => {
    setup({ length: FIVE });
    container.style.zoom = '2';
    await nextFrame();
    expect(counts).toEqual([5]);
    await resize(FIVE - 1, 4);
    await resize(FIVE, 5);
  });

  test('the trailing items go first, as many as make room for the indicator', async () => {
    setup({ length: 250 });
    await vi.waitFor(() => expect(counts).toEqual([3]));
    expect(items.map((item) => item.hasAttribute('data-overflowed'))).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
    // Three items and the indicator fit.
    expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth);
  });

  test('display: contents counts the boxes inside it; a box out of the flow doesn’t count', async () => {
    setup({ length: FIVE, wrap: true });
    const decoration = container.appendChild(document.createElement('div'));
    decoration.style.cssText = 'position: absolute; inline-size: 500px;';
    await nextFrame();
    expect(counts).toEqual([5]);
    await resize(FIVE - 1, 4);
    expect(items[4]!.hasAttribute('data-overflowed')).toBe(true);
  });

  test('maxItems: past it, one fewer shows, and the indicator takes the last place', async () => {
    let max: number | undefined = 3;
    setup({ length: 400, maxItems: () => max });
    await nextFrame();
    expect(counts).toEqual([2]);
    expect(overflowing()).toBe(true);
    max = 4;
    handle!.update();
    await nextFrame();
    expect(counts.at(-1)).toBe(3);
    // As many as there are: all of them, without the indicator
    max = 5;
    handle!.update();
    await nextFrame();
    expect(counts.at(-1)).toBe(5);
    expect(overflowing()).toBe(false);
  });

  test('room: a container as long as its content overflows past the room it has', async () => {
    let room: number | undefined;
    setup({ room: () => room ?? container.clientWidth });
    await nextFrame();
    expect(counts).toEqual([5]);
    room = FIVE - 1;
    handle!.update();
    await nextFrame();
    expect(counts.at(-1)).toBe(4);
  });

  test('a column: along its block axis', async () => {
    setup({ length: FIVE, axis: () => 'vertical' });
    await nextFrame();
    expect(counts).toEqual([5]);
    container.style.blockSize = `${FIVE - 1}px`;
    await vi.waitFor(() => expect(counts.at(-1)).toBe(4));
    expect(container.scrollHeight).toBeLessThanOrEqual(container.clientHeight);
  });

  test('it measures in the next frame, once for the changes in a frame', async () => {
    const frames = vi.spyOn(window, 'requestAnimationFrame');
    try {
      setup({ length: 250 });
      // Not yet
      expect(counts).toEqual([]);
      expect(shown()).toBe(5);
      expect(frames).toHaveBeenCalledTimes(1);
      handle!.update();
      handle!.update();
      expect(frames).toHaveBeenCalledTimes(1);
      await vi.waitFor(() => expect(counts).toEqual([3]));
    } finally {
      frames.mockRestore();
    }
  });

  test('detach takes its marks away, reports that none has gone, and stops measuring', async () => {
    setup({ length: 250 });
    await vi.waitFor(() => expect(counts).toEqual([3]));
    handle!.detach();
    handle = undefined;
    expect(shown()).toBe(5);
    expect(counts).toEqual([3, 5]);
    expect(overflowing()).toBe(false);
    container.style.inlineSize = '200px';
    await nextFrame();
    await nextFrame();
    expect(counts).toEqual([3, 5]);
    expect(shown()).toBe(5);
  });

  test('detach with every item in the row reports nothing more', async () => {
    setup({ length: 400 });
    await vi.waitFor(() => expect(counts).toEqual([5]));
    handle!.detach();
    handle = undefined;
    expect(counts).toEqual([5]);
  });

  test('a button inside another box in the row, or in an overlay open in it, stays there', async () => {
    setup({ length: 250 });
    await vi.waitFor(() => expect(counts).toEqual([3]));
    handle!.detach();
    const field = document.createElement('div');
    field.style.cssText = 'flex: none; inline-size: 50px; block-size: 20px;';
    const nested = field.appendChild(document.createElement('button'));
    container.insertBefore(field, indicator);
    const popover = container.appendChild(document.createElement('div'));
    popover.popover = 'manual';
    const inPopover = popover.appendChild(document.createElement('button'));
    popover.showPopover();
    let gone: readonly HTMLElement[] = [];
    // Given out of their order in the row
    handle = attachOverflow(container, {
      items: () => [nested, inPopover, ...[...items].reverse()],
      indicator: () => indicator,
      onOverflowedChange: (next) => (gone = next),
    });
    await vi.waitFor(() => expect(gone.length).toBeGreaterThan(0));
    expect(gone).not.toContain(nested);
    expect(gone).not.toContain(inPopover);
    expect([nested, inPopover].some((each) => each.hasAttribute('data-overflowed'))).toBe(false);
    // The trailing items, in their order in the row
    expect(gone).toEqual(items.slice(items.length - gone.length));
    popover.hidePopover();
  });

  test('an item going with the focus gives it to the indicator, and back to the last item', async () => {
    setup({ length: 400 });
    await nextFrame();
    for (const each of [...items, indicator]) each.tabIndex = 0;
    items[4]!.focus();
    await resize(250, 3);
    expect(document.activeElement).toBe(indicator);
    await resize(400, 5);
    expect(document.activeElement).toBe(items[4]);
  });

  test('every item fitting with the focus in the menu, which goes with the indicator, the last item takes it', async () => {
    setup({ length: 250 });
    await vi.waitFor(() => expect(counts).toEqual([3]));
    for (const each of items) each.tabIndex = 0;
    const menu = container.appendChild(document.createElement('div'));
    menu.className = 'indicator';
    menu.style.position = 'fixed';
    const choice = menu.appendChild(document.createElement('button'));
    choice.focus();
    await resize(400, 5);
    expect(document.activeElement).toBe(items[4]);
    // What stays in the row keeps the focus.
    items[0]!.focus();
    await resize(250, 3);
    await resize(400, 5);
    expect(document.activeElement).toBe(items[0]);
  });

  test('the focus on something outside, hidden as every item fits, isn’t the row’s to take', async () => {
    setup({ length: 400 });
    await nextFrame();
    for (const each of items) each.tabIndex = 0;
    const outside = document.body.appendChild(document.createElement('button'));
    outside.focus();
    // In the frame it measures in, before the browser takes the focus off
    requestAnimationFrame(() => (outside.style.display = 'none'));
    handle!.update();
    await nextFrame();
    expect(container.contains(document.activeElement)).toBe(false);
    outside.remove();
  });

  test('the last item not taking the focus itself, the last thing in it Tab stops at does', async () => {
    setup({ length: 250 });
    await vi.waitFor(() => expect(counts).toEqual([3]));
    for (const each of [...items.slice(0, 4), indicator]) each.tabIndex = 0;
    const [, second, disabled] = Array.from({ length: 3 }, () =>
      items[4]!.appendChild(document.createElement('button')),
    );
    disabled!.disabled = true;
    indicator.focus();
    await resize(400, 5);
    expect(document.activeElement).toBe(second);
  });

  test('items with nothing to take the focus leave it to the one before', async () => {
    setup({ length: 250 });
    await vi.waitFor(() => expect(counts).toEqual([3]));
    // Focusable, though Tab doesn't stop at it
    items[2]!.tabIndex = -1;
    items[3]!.appendChild(document.createElement('button')).disabled = true;
    items[4]!.textContent = 'Text';
    indicator.tabIndex = 0;
    indicator.focus();
    await resize(400, 5);
    expect(document.activeElement).toBe(items[2]);
  });

  test('maxItems: a whole number from 1', async () => {
    let max = 2.5;
    setup({ length: 400, maxItems: () => max });
    // As 2: one item, and the indicator
    await vi.waitFor(() => expect(counts.at(-1)).toBe(1));
    max = 0;
    handle!.update();
    // As 1: the indicator alone
    await vi.waitFor(() => expect(counts.at(-1)).toBe(0));
  });
});
