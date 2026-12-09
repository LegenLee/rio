// An element's CSS zoom, for the behaviors that measure in one unit and write in another. A box's
// `getBoundingClientRect()`, a pointer's `clientX` and `clientY`, and the window's size are the
// page's px, with every `zoom` on the way to the element applied. An element's `offsetWidth`,
// `scrollTop`, and computed style, and the px written to its style, are its own px, without them.
// A value goes into the unit of the element it is written to or compared with.

/**
 * How many of the page's px one of `element`'s own px takes: its `currentCSSZoom`, every `zoom`
 * on it and its ancestors multiplied. A browser without it (Chrome before 128, Firefox before 126,
 * Safari before 26.4) gives 1.
 */
export function zoomOf(element: Element): number {
  return (element.currentCSSZoom as number | undefined) ?? 1;
}
