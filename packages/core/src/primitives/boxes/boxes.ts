// The boxes an element lays out, for the behaviors that measure or watch them: the overflow menu's
// and the swipe's. Not exported from the package: a helper of those.

/**
 * The boxes `parent` lays out: its children, and in place of one with no box of its own, as a
 * tooltip's element around its button (`display: contents`), the boxes inside it. Those not shown
 * or out of the flow aren't among them.
 */
export const boxesIn = (parent: Element): Element[] =>
  [...parent.children].flatMap((child) => {
    const { display, position } = getComputedStyle(child);
    if (display === 'contents') return boxesIn(child);
    return display === 'none' || position === 'absolute' || position === 'fixed' ? [] : [child];
  });
