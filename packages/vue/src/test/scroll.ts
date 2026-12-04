// Scrolling a box, for the components that move as their content scrolls
// (`primitives/scroll-follow` in `@rio-m3e/core`).
import { createThemeVariables } from '@rio-m3e/tokens';
import { defineComponent, h, ref, type Ref, type VNode } from 'vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

/**
 * A 300px box whose 2000px of content scrolls, with `around` given the box (its scroll target)
 * and rendered beside it: before it, at the top of its content, when `inside`.
 */
export const scrollBox = (around: (target: Ref<HTMLElement | null>) => VNode[], inside = false) =>
  defineComponent(() => {
    const target = ref<HTMLElement | null>(null);
    return () =>
      h('div', { style: theme }, [
        ...(inside ? [] : around(target)),
        h(
          'div',
          {
            ref: target,
            'data-testid': 'box',
            style: { blockSize: '300px', overflow: 'auto' },
          },
          [...(inside ? around(target) : []), h('div', { style: { blockSize: '2000px' } })],
        ),
      ]);
  });

/**
 * Scrolls a box, and resolves with what `read` finds as its scroll arrives: when the scrolling
 * stops part way, what moves goes on to the nearer end a moment later.
 */
export const scrollAndRead = <T>(box: HTMLElement, top: number, read: () => T) =>
  new Promise<T>((resolve) => {
    box.addEventListener('scroll', () => resolve(read()), { once: true });
    box.scrollTo({ top, behavior: 'instant' });
  });
