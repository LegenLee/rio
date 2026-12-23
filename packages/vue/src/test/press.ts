// Where a press lands, as the browser hit-tests a point, for the tests of press targets.

/** The button a press at a point reaches, or nothing */
export const pressedButton = (x: number, y: number) =>
  document.elementFromPoint(x, y)?.closest<HTMLElement>('button') ?? null;

/**
 * The whole pixel `by` past `edge`, or nearer it: a point between pixels can land a pixel further,
 * past what a test means to reach.
 */
export const past = (edge: number, by: number) =>
  by < 0 ? Math.ceil(edge + by) : Math.floor(edge + by);
