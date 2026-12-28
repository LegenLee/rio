import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { cdp, server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { createTextVNode, defineComponent, h, ref } from 'vue';
import Carousel from './Carousel.vue';
import CarouselItem from './CarouselItem.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

/**
 * A carousel 412px wide, so its list is 380px, as the spec's video, of `count` items, in a box
 * styled `frame`
 */
const setup = async (
  props: Record<string, unknown> = {},
  count = 6,
  dir = 'ltr',
  frame: Record<string, string> = {},
) => {
  const onClick = vi.fn();
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { dir, style: { ...theme, inlineSize: '412px', ...frame } }, [
          h('button', null, 'Before'),
          h(Carousel, { label: 'Places', style: { blockSize: '200px' }, ...props }, () =>
            Array.from({ length: count }, (_, i) =>
              h(CarouselItem, { key: i, onClick }, () => `Place ${i + 1}`),
            ),
          ),
          h('button', null, 'After'),
        ]),
    ),
  );
  const list = screen.container.querySelector<HTMLElement>('.rio-carousel__list')!;
  const items = () => [...list.querySelectorAll<HTMLElement>('.rio-carousel__item')];
  /** Where an item shows, as its mask cuts it, from the list's start */
  const shown = (item: HTMLElement) => {
    const box = item.querySelector('.rio-carousel-item')!.getBoundingClientRect();
    const mask = parseFloat(item.style.getPropertyValue('--rio-carousel-mask')) || 0;
    const start = list.getBoundingClientRect().left;
    return { left: Math.round(box.left + mask - start), width: Math.round(box.width - 2 * mask) };
  };
  return { screen, list, items, shown, onClick };
};

describe('RioCarousel', () => {
  test('multi-browse: a large, a medium, and a small item, as the spec draws them', async () => {
    const { items, shown } = await setup();
    await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
    expect(items().slice(0, 3).map(shown)).toEqual([
      { left: 0, width: 186 },
      { left: 194, width: 122 },
      { left: 324, width: 56 },
    ]);
  });

  test('as it scrolls, the items grow and shrink between the keylines', async () => {
    const { list, items, shown } = await setup();
    await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
    list.style.scrollSnapType = 'none';
    list.scrollLeft = 97;
    await vi.waitFor(() => expect(shown(items()[1]!).width).toBeGreaterThan(122));
    const [, second, third] = items().map(shown);
    // Half way to the next keylines: the medium one on its way to large, the small one to medium
    expect(second!.width).toBeCloseTo((122 + 186) / 2, -1);
    expect(third!.width).toBeCloseTo((56 + 122) / 2, -1);
  });

  test('a list of items for assistive technology, each a button its keys press', async () => {
    const { screen, onClick } = await setup();
    expect(screen.getByRole('list', { name: 'Places' }).element()).toBeTruthy();
    expect(screen.getByRole('listitem').all()).toHaveLength(6);
    const first = screen.getByRole('button', { name: 'Place 1' });
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(document.activeElement).toBe(first.element());
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('Left and Right move between the items; Down leaves the carousel', async () => {
    const { screen } = await setup();
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement?.textContent).toBe('Place 2');
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement?.textContent).toBe('Place 1');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('After');
  });

  test('an item the keyboard focuses scrolls to where it snaps', async () => {
    const { screen, list } = await setup();
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await vi.waitFor(() => expect(list.scrollLeft).toBe(3 * (186 + 8)));
  });

  // A real mouse's presses and moves, sent through Chromium's DevTools protocol
  describe.skipIf(server.browser !== 'chromium')('a mouse drags the list', () => {
    /**
     * Presses on the list, moves `by` px along it in `steps`, a frame apart, and lets go, after a
     * pause if `slow`
     */
    const drag = async (list: HTMLElement, by: number, steps: number, slow = false) => {
      const box = list.getBoundingClientRect();
      const at = { x: box.left + 300, y: box.top + box.height / 2 };
      // Each event says when it happened, in seconds: the drag's speed is measured from these
      // times, and how long an event takes to get to the page would change it otherwise.
      let timestamp = Date.now() / 1000;
      const mouse = (type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', x: number) =>
        cdp().send('Input.dispatchMouseEvent', {
          type,
          x,
          y: at.y,
          button: 'left',
          buttons: type === 'mouseReleased' ? 0 : 1,
          clickCount: 1,
          timestamp,
        });
      await mouse('mousePressed', at.x);
      for (let i = 1; i <= steps; i++) {
        timestamp += 0.016;
        await mouse('mouseMoved', at.x + (by * i) / steps);
      }
      timestamp += slow ? 0.2 : 0.016;
      await mouse('mouseReleased', at.x + by);
    };
    const restsAt = (list: HTMLElement, left: number) =>
      vi.waitFor(() => expect(Math.round(list.scrollLeft)).toBe(left), { timeout: 2000 });

    test('let go, it comes to rest on the nearest item; the click it ends with does nothing', async () => {
      const { list, items, onClick } = await setup();
      await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
      await drag(list, -150, 10, true);
      // The second item's place: the large item and the space after it
      await restsAt(list, 194);
      expect(list.hasAttribute('data-dragging')).toBe(false);
      expect(onClick).not.toHaveBeenCalled();
      await drag(list, 60, 10, true);
      await restsAt(list, 194);
    });

    test('flung, it goes on to the next item the way it went, no further', async () => {
      const { list, items } = await setup();
      await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
      await drag(list, -60, 2);
      await restsAt(list, 194);
      await drag(list, -500, 4);
      await restsAt(list, 388);
      await drag(list, 60, 2);
      await restsAt(list, 194);
    });

    test('an uncontained carousel stays where it is let go', async () => {
      const { list, items } = await setup({ layout: 'uncontained' });
      await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
      await drag(list, -150, 10, true);
      await restsAt(list, 150);
    });
  });

  test('an image or a link in an item doesn’t start the browser’s own drag', async () => {
    const { items } = await setup();
    const item = items()[0]!.querySelector('.rio-carousel-item')!;
    const dragStart = () => {
      const start = new DragEvent('dragstart', { bubbles: true, cancelable: true });
      item.dispatchEvent(start);
      return start.defaultPrevented;
    };
    // While a mouse presses it, which the drag tracks
    const press = { bubbles: true, isPrimary: true, pointerId: 1, pointerType: 'mouse' };
    item.dispatchEvent(new PointerEvent('pointerdown', { ...press, button: 0, buttons: 1 }));
    expect(dragStart()).toBe(true);
    item.dispatchEvent(new PointerEvent('pointerup', { ...press, button: 0, buttons: 0 }));
    expect(dragStart()).toBe(false);
  });

  test('hero: one large item and a small one', async () => {
    const { items, shown } = await setup({ layout: 'hero' });
    await vi.waitFor(() => expect(shown(items()[1]!).width).toBeLessThanOrEqual(56));
    const [first, second] = items().map(shown);
    expect(first!.left).toBe(0);
    expect(first!.width + 8 + second!.width).toBe(380);
  });

  test('centered hero: a large item between two small ones', async () => {
    const { list, items, shown } = await setup({ layout: 'centered-hero' });
    // 40px either side of a 284px one (Compose's centered hero in 380px)
    await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(284));
    const snap = parseFloat(items()[1]!.style.getPropertyValue('--rio-carousel-snap'));
    expect(snap).toBe(40 + 8);
    list.scrollLeft = 284 + 8 - snap;
    await vi.waitFor(() => expect(shown(items()[1]!)).toEqual({ left: 48, width: 284 }));
    expect(shown(items()[0]!)).toEqual({ left: 0, width: 40 });
    expect(shown(items()[2]!)).toEqual({ left: 340, width: 40 });
  });

  test.each(['hero', 'centered-hero', 'multi-browse'])(
    '%s in a grid: as wide as the grid, not as its items',
    async (layout) => {
      const { screen, items } = await setup({ layout }, 6, 'ltr', { display: 'grid' });
      await vi.waitFor(() => expect(items()[0]!.style.getPropertyValue('--rio-carousel-shift')));
      // A few frames, for the items' widths to widen it, as they did
      for (let i = 0; i < 3; i++) await new Promise((done) => requestAnimationFrame(done));
      const root = screen.container.querySelector('.rio-carousel')!;
      expect(root.getBoundingClientRect().width).toBe(412);
      expect(items()[0]!.getBoundingClientRect().width).toBeLessThanOrEqual(380);
    },
  );

  test('items put in another order snap where their new places do', async () => {
    const order = ref([0, 1, 2, 3, 4, 5]);
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, inlineSize: '412px' } }, [
            h(Carousel, { label: 'Places', style: { blockSize: '200px' } }, () =>
              order.value.map((i) =>
                // Stable slots, as a template compiles them: the items render again only if their
                // props change.
                h(
                  CarouselItem,
                  { key: i, 'data-at': String(i) },
                  { default: () => [createTextVNode(`Place ${i}`)], _: 1 as never },
                ),
              ),
            ),
          ]),
      ),
    );
    const snaps = () =>
      [...screen.container.querySelectorAll<HTMLElement>('.rio-carousel__item')].map((item) =>
        item.style.getPropertyValue('--rio-carousel-snap'),
      );
    await vi.waitFor(() => expect(snaps().every((snap) => snap !== '')).toBe(true));
    const before = snaps();
    // The snaps differ along the row, so a stale one shows.
    expect(new Set(before).size).toBeGreaterThan(1);
    // The first to the end: each item now has the place, and so the snap, of the one after it.
    order.value = [1, 2, 3, 4, 5, 0];
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(snaps()).toEqual(before);
  });

  test('uncontained: items of one width, from 16px in, cut off at the end', async () => {
    const { items, shown } = await setup({ layout: 'uncontained', itemWidth: 150 });
    await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(150));
    expect(shown(items()[0]!).width).toBeLessThanOrEqual(150);
  });

  test('under reduced motion, every item is the large item’s width, unmasked', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const { items, shown } = await setup();
    await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
    expect(items().slice(0, 3).map(shown)).toEqual([
      { left: 0, width: 186 },
      { left: 194, width: 186 },
      { left: 388, width: 186 },
    ]);
  });

  test('right to left, the items run from the right', async () => {
    const { list, items } = await setup({}, 6, 'rtl');
    await vi.waitFor(() => expect(items()[0]!.getBoundingClientRect().width).toBe(186));
    expect(Math.round(items()[0]!.getBoundingClientRect().right)).toBe(
      Math.round(list.getBoundingClientRect().right),
    );
  });
});
