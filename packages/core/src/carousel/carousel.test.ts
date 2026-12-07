import { describe, expect, test, vi } from 'vitest';
import {
  CAROUSEL_ITEM_WIDTH,
  CAROUSEL_LAYOUTS,
  carouselItemSkeleton,
  createCarousel,
  createCarouselItem,
  type CarouselItemProps,
  type CarouselLayoutInfo,
  type CarouselProps,
} from './carousel';

const click = () => {
  let prevented = false;
  return {
    preventDefault: () => (prevented = true),
    get defaultPrevented() {
      return prevented;
    },
  } as unknown as MouseEvent;
};

describe('createCarousel', () => {
  const carousel = (props: CarouselProps, layout?: CarouselLayoutInfo) =>
    createCarousel({ props: () => props, layout: () => layout });

  test('the four layouts, multi-browse by default; a list named by `label`', () => {
    expect(CAROUSEL_LAYOUTS).toEqual(['multi-browse', 'hero', 'centered-hero', 'uncontained']);
    const c = carousel({ label: 'Places' });
    expect(c.layout()).toBe('multi-browse');
    expect(c.parts.root()).toMatchObject({ class: 'rio-carousel', 'data-layout': 'multi-browse' });
    expect(c.parts.list()).toEqual({
      class: 'rio-carousel__list',
      role: 'list',
      'aria-label': 'Places',
    });
  });

  test('the large item’s width: 186px, a hero’s as wide as fits, or `itemWidth` above 0', () => {
    expect(carousel({}).preferredItemWidth()).toBe(CAROUSEL_ITEM_WIDTH);
    expect(carousel({ layout: 'uncontained' }).preferredItemWidth()).toBe(186);
    expect(carousel({ layout: 'hero' }).preferredItemWidth()).toBeUndefined();
    expect(carousel({ layout: 'centered-hero' }).preferredItemWidth()).toBeUndefined();
    expect(carousel({ itemWidth: 240 }).preferredItemWidth()).toBe(240);
    expect(carousel({ itemWidth: 0 }).preferredItemWidth()).toBe(186);
    expect(carousel({ layout: 'hero', itemWidth: -10 }).preferredItemWidth()).toBeUndefined();
  });

  test('renders the width measured, or the one it starts from, and where each item snaps', () => {
    expect(carousel({}).parts.root().style).toContain('--rio-carousel-item-size: 186px');
    expect(carousel({ layout: 'hero' }).parts.root().style).toBeFalsy();
    const measured = carousel({}, { itemSize: 170, snaps: [0, 40] });
    expect(measured.parts.root().style).toContain('--rio-carousel-item-size: 170px');
    expect(measured.snapOf(1)).toBe(40);
    expect(measured.snapOf(2)).toBeUndefined();
    expect(carousel({}).snapOf(0)).toBeUndefined();
  });
});

describe('createCarouselItem', () => {
  const setup = (props: CarouselItemProps = {}, action = false, snaps?: readonly number[]) => {
    const onClick = vi.fn();
    const item = createCarouselItem({
      props: () => props,
      listeners: () => ({ action }),
      carousel: () => (snaps ? { snapOf: (index) => snaps[index] } : undefined),
      index: () => 1,
      onClick,
    });
    return { item, onClick };
  };

  test('a link with `href`: an `<a>`, which acts', () => {
    const { item, onClick } = setup({ href: '/places/1' });
    expect(item.kind()).toBe('link');
    expect(item.tag()).toBe('a');
    expect(item.skeleton()).toEqual(carouselItemSkeleton('a'));
    expect(item.acts()).toBe(true);
    expect(item.parts.action()).toMatchObject({
      class: 'rio-carousel-item',
      'data-kind': 'link',
      href: '/places/1',
    });
    item.handleClick(click());
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a button with a click listener: `role="button"`, in the tab order', () => {
    const { item, onClick } = setup({}, true);
    expect(item.kind()).toBe('button');
    expect(item.tag()).toBe('div');
    expect(item.parts.action()).toMatchObject({ role: 'button', tabindex: '0' });
    expect(item.parts.action()['aria-disabled']).toBeUndefined();
    item.handleClick(click());
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('static otherwise: a group, which takes a name and the focus, and doesn’t act', () => {
    const { item, onClick } = setup();
    expect(item.kind()).toBe('static');
    expect(item.acts()).toBe(false);
    expect(item.parts.action()).toEqual({
      class: 'rio-carousel-item',
      'data-kind': 'static',
      'data-disabled': undefined,
      role: 'group',
      tabindex: '0',
    });
    const event = click();
    item.handleClick(event);
    expect(onClick).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  test('disabled: a button out of the tab order, a link without its address; a click does nothing', () => {
    const button = setup({ disabled: true }, true);
    expect(button.item.parts.action()).toMatchObject({
      'data-disabled': '',
      'aria-disabled': 'true',
    });
    expect(button.item.parts.action().tabindex).toBeUndefined();
    const event = click();
    button.item.handleClick(event);
    expect(event.defaultPrevented).toBe(true);
    expect(button.onClick).not.toHaveBeenCalled();

    const link = setup({ href: '/places/1', disabled: true });
    expect(link.item.parts.action()).toMatchObject({
      'data-disabled': '',
      'aria-disabled': 'true',
    });
    expect(link.item.parts.action().href).toBeUndefined();
    link.item.handleClick(click());
    expect(link.onClick).not.toHaveBeenCalled();

    // A static item has nothing to disable.
    expect(setup({ disabled: true }).item.parts.action()['data-disabled']).toBeUndefined();
  });

  test('its `<li>` renders where it snaps, once the carousel has measured', () => {
    expect(setup({}, false, [0, 24]).item.parts.root()).toMatchObject({
      class: 'rio-carousel__item',
    });
    expect(setup({}, false, [0, 24]).item.parts.root().style).toContain(
      '--rio-carousel-snap: 24px',
    );
    expect(setup().item.parts.root().style).toBeFalsy();
  });
});
