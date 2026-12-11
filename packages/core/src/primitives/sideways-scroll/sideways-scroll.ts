// Whether a sideways move is an element's own: one that scrolls sideways takes the arrow keys and a
// trackpad's sideways scroll, before the tabs' panels around it, or an item's swipe. Not exported
// from the package: a helper of those.

/** Whether `element` scrolls sideways: it is wider inside than it shows, and lets it scroll */
const scrollsSideways = (element: Element) =>
  element.scrollWidth > element.clientWidth &&
  /auto|scroll/.test(getComputedStyle(element).overflowX);

/** Whether `target`, or an element around it inside `root`, scrolls sideways */
export function inSidewaysScroller(target: Element, root: Element): boolean {
  for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
    if (scrollsSideways(el)) return true;
  }
  return false;
}
