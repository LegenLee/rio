// The large badge's typeface, so its width doesn't depend on the fonts the system has
import '@fontsource/roboto/500.css';
import { beforeAll, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, type VNode } from 'vue';
import ButtonGroup from '../button-group/ButtonGroup.vue';
import IconButton from '../icon-button/IconButton.vue';
import { accentTheme, rgb, scheme } from '../test/accent';
import Badge from './Badge.vue';

/** A 24px icon, as the badge marks */
const icon = () => h('span', { class: 'icon', style: 'display: block; width: 24px; height: 24px' });

const show = async (content: () => VNode, dir = 'ltr') => {
  const screen = await render(
    defineComponent(
      () => () => h('div', { dir, style: { ...accentTheme, padding: '24px' } }, [content()]),
    ),
  );
  const root = screen.container as HTMLElement;
  const badge = root.querySelector<HTMLElement>('.rio-badge')!;
  const anchor = root.querySelector<HTMLElement>('.icon');
  return { screen, root, badge, anchor };
};

const box = (el: Element) => el.getBoundingClientRect();

beforeAll(async () => {
  await document.fonts.load('500 11px Roboto');
});

describe('RioBadge', () => {
  describe('placement', () => {
    test('a small badge: a 6px dot in the icon’s upper trailing corner', async () => {
      const { badge, anchor } = await show(() => h(Badge, null, icon));
      expect(badge.dataset.size).toBe('small');
      expect([box(badge).width, box(badge).height]).toEqual([6, 6]);
      // Its lower leading corner 6px down and 6px in from the icon's upper trailing corner
      expect(box(badge).bottom - box(anchor!).top).toBe(6);
      expect(box(anchor!).right - box(badge).left).toBe(6);
    });

    test('a large badge: 16px high, 14px down and 12px in from the corner', async () => {
      const { badge, anchor } = await show(() => h(Badge, { value: 3 }, icon));
      expect(badge.dataset.size).toBe('large');
      expect([box(badge).width, box(badge).height]).toEqual([16, 16]);
      expect(box(badge).bottom - box(anchor!).top).toBe(14);
      expect(box(anchor!).right - box(badge).left).toBe(12);
    });

    test('a longer count grows toward the trailing side, its leading edge where it was', async () => {
      const { badge, anchor } = await show(() => h(Badge, { value: 1200 }, icon));
      expect(badge.textContent).toBe('999+');
      // The spec's maximum character count: 34px wide
      expect(Math.abs(box(badge).width - 34)).toBeLessThanOrEqual(2);
      expect(box(anchor!).right - box(badge).left).toBe(12);
    });

    test('right to left, mirrored to the upper left corner', async () => {
      const small = await show(() => h(Badge, null, icon), 'rtl');
      expect(box(small.badge).left).toBe(box(small.anchor!).left);
      expect(box(small.badge).top).toBe(box(small.anchor!).top);
      small.screen.unmount();
      const large = await show(() => h(Badge, { value: 3 }, icon), 'rtl');
      expect(box(large.badge).right - box(large.anchor!).left).toBe(12);
    });

    test('without anything to mark, a badge on its own, inline', async () => {
      const { root, badge } = await show(() => h(Badge, { value: 'New' }));
      expect(root.querySelector('.rio-badge-anchor')).toBeNull();
      expect(getComputedStyle(badge).position).toBe('static');
      expect(badge.textContent).toBe('New');
    });

    test('in an icon button, on its icon, and the button keeps its size', async () => {
      const { root, badge, anchor } = await show(() =>
        h(IconButton, { label: 'Inbox, 3 new', variant: 'standard' }, () =>
          h(Badge, { value: 3 }, icon),
        ),
      );
      const button = root.querySelector('.rio-icon-button')!;
      expect([box(button).width, box(button).height]).toEqual([40, 40]);
      expect(box(anchor!).right - box(badge).left).toBe(12);
    });
  });

  describe('the text', () => {
    test('a count, up to `max`, then `max` and a plus', async () => {
      const at = async (value: number, max?: number) => {
        const { screen, badge } = await show(() => h(Badge, { value, max }, icon));
        const text = badge.textContent;
        screen.unmount();
        return text;
      };
      expect(await at(7)).toBe('7');
      expect(await at(999)).toBe('999');
      expect(await at(1000)).toBe('999+');
      expect(await at(120, 99)).toBe('99+');
    });

    test('in the language’s digits', async () => {
      const { badge } = await show(() => h(Badge, { value: 12, locale: 'ar-EG' }, icon));
      expect(badge.textContent).toBe('١٢');
    });

    test('hidden from assistive technology: the element it marks says it in its name', async () => {
      const { screen, badge } = await show(() =>
        h(IconButton, { label: 'Inbox, 3 new', variant: 'standard' }, () =>
          h(Badge, { value: 3 }, icon),
        ),
      );
      expect(badge.getAttribute('aria-hidden')).toBe('true');
      await expect.element(screen.getByRole('button', { name: 'Inbox, 3 new' })).toBeVisible();
    });
  });

  describe('colors', () => {
    const paint = (badge: HTMLElement) => {
      const style = getComputedStyle(badge);
      return [style.backgroundColor, style.color];
    };

    test('error and on-error', async () => {
      const { badge } = await show(() => h(Badge, { value: 3 }, icon));
      expect(paint(badge)).toEqual([rgb(scheme.error), rgb(scheme.onError)]);
    });

    test('its own color, by name', async () => {
      const { badge } = await show(() => h(Badge, { value: 3, color: 'tertiary' }, icon));
      expect(paint(badge)).toEqual([rgb(scheme.tertiary), rgb(scheme.onTertiary)]);
    });

    test('tonal: the container and its on-container color, error’s without a color', async () => {
      const plain = await show(() => h(Badge, { value: 'New', variant: 'tonal' }, icon));
      expect(paint(plain.badge)).toEqual([
        rgb(scheme.errorContainer),
        rgb(scheme.onErrorContainer),
      ]);
      plain.screen.unmount();
      const colored = await show(() =>
        h(Badge, { value: 'New', variant: 'tonal', color: 'primary' }, icon),
      );
      expect(paint(colored.badge)).toEqual([
        rgb(scheme.primaryContainer),
        rgb(scheme.onPrimaryContainer),
      ]);
    });

    test("not the color of a component around it; a name the theme doesn't have keeps error", async () => {
      const grouped = await show(() =>
        h(ButtonGroup, { color: 'tertiary' }, () => [
          h(IconButton, { label: 'Inbox, 3 new', variant: 'standard' }, () =>
            h(Badge, { value: 3 }, icon),
          ),
        ]),
      );
      expect(paint(grouped.badge)).toEqual([rgb(scheme.error), rgb(scheme.onError)]);
      grouped.screen.unmount();
      const unknown = await show(() => h(Badge, { value: 3, color: 'warning' }, icon));
      expect(paint(unknown.badge)).toEqual([rgb(scheme.error), rgb(scheme.onError)]);
    });
  });
});
