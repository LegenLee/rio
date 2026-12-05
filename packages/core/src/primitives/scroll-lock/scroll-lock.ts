// Locks the page's scroll while a modal overlay is open, as a dialog or a modal navigation rail:
// the document's root gets `overflow: hidden`. A page that had a scrollbar keeps its space
// (`scrollbar-gutter: stable`), so the page doesn't shift sideways. Locks count up across the
// document, and the root's own inline values come back when the last one is released.

const locks = new WeakMap<Document, { count: number; restore: () => void }>();

/** Locks `document`'s scroll, until `unlockScroll` is called as many times. */
export function lockScroll(document: Document): void {
  const lock = locks.get(document);
  if (lock) {
    lock.count++;
    return;
  }
  const html = document.documentElement;
  const view = document.defaultView!;
  const { overflow, scrollbarGutter } = html.style;
  const scrollbar = view.innerWidth - html.clientWidth;
  html.style.overflow = 'hidden';
  // The scrollbar's space stays, unless the page reserves it already.
  if (scrollbar > 0 && view.getComputedStyle(html).scrollbarGutter === 'auto') {
    html.style.scrollbarGutter = 'stable';
  }
  locks.set(document, {
    count: 1,
    restore() {
      html.style.overflow = overflow;
      html.style.scrollbarGutter = scrollbarGutter;
    },
  });
}

/** Releases one lock; the last one gives the page its scroll back. */
export function unlockScroll(document: Document): void {
  const lock = locks.get(document);
  if (!lock || --lock.count > 0) return;
  lock.restore();
  locks.delete(document);
}
