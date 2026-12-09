// Scrolling a box or the document, for the components that move as their content scrolls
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

/** What `styled` changed, to put back */
let undos: (() => void)[] = [];

/**
 * Sets an element's style for a test, as an app's layout sets the root's and the body's:
 * `restoreStyles`, after each test, puts it back. A file that sets the root's or the body's is
 * one of its own, as each test file has a page of its own.
 */
export const styled = (element: HTMLElement, text: string) => {
  const before = element.getAttribute('style');
  element.setAttribute('style', text);
  undos.push(() =>
    before === null ? element.removeAttribute('style') : element.setAttribute('style', before),
  );
};

/** Puts back what `styled` changed, and scrolls the document back to its top. */
export const restoreStyles = () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.body.scrollTo({ top: 0, behavior: 'instant' });
  for (const undo of undos.reverse()) undo();
  undos = [];
};

// Chrome may send a body's scroll events to the document, and so to the window.
/**
 * Scrolls `on`, an element, the body, or the window, and resolves at the scroll, once what follows
 * it has followed it.
 */
export const scrollOn = (on: HTMLElement | Window, top: number) =>
  new Promise<void>((resolve) => {
    const sources = [on, window, document.body];
    const done = () => {
      for (const source of sources) source.removeEventListener('scroll', done);
      resolve();
    };
    for (const source of sources) source.addEventListener('scroll', done);
    on.scrollTo({ top, behavior: 'instant' });
  });
