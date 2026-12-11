import { describe, expect, test, vi } from 'vitest';
import { trackPress, type PressClaim } from './claim';

/** An outer element and one inside it, and a press on the inner one */
const setup = () => {
  const outer = document.createElement('div');
  const inner = document.createElement('div');
  outer.append(inner);
  document.body.append(outer);
  const down = new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 });
  /** Whether `claim` waits as the pointer moves over `target`, as its listener asks */
  const waitsOver = (claim: PressClaim, target: Element) => {
    let waits: boolean | undefined;
    const listener = (event: Event) => (waits = claim.waits(event));
    document.addEventListener('pointermove', listener);
    target.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1 }));
    document.removeEventListener('pointermove', listener);
    return waits;
  };
  return { outer, inner, down, waitsOver };
};

describe('trackPress', () => {
  test('one outside waits while one inside, under the pointer, may still take the press', () => {
    const { outer, inner, down, waitsOver } = setup();
    const innerClaim = trackPress(down, inner, vi.fn())!;
    const outerClaim = trackPress(down, outer, vi.fn())!;
    expect(waitsOver(innerClaim, inner)).toBe(false);
    expect(waitsOver(outerClaim, inner)).toBe(true);
    // A mouse's moves go to what is under it: the inner one hears no more.
    expect(waitsOver(outerClaim, outer)).toBe(false);
    innerClaim.leave();
    expect(waitsOver(outerClaim, inner)).toBe(false);
    outer.remove();
  });

  test('one that takes the press makes the others give it up, once', () => {
    const { outer, inner, down, waitsOver } = setup();
    const innerLost = vi.fn();
    const outerLost = vi.fn();
    const innerClaim = trackPress(down, inner, innerLost)!;
    const outerClaim = trackPress(down, outer, outerLost)!;
    outerClaim.take();
    expect(innerLost).toHaveBeenCalledOnce();
    expect(outerLost).not.toHaveBeenCalled();
    // Given up, it takes nothing.
    innerClaim.take();
    expect(outerLost).not.toHaveBeenCalled();
    outerClaim.take();
    expect(innerLost).toHaveBeenCalledOnce();
    expect(waitsOver(outerClaim, inner)).toBe(false);
    outer.remove();
  });

  test('one that left takes nothing, and gives nothing up as another takes the press', () => {
    const { outer, inner, down } = setup();
    const innerLost = vi.fn();
    const outerLost = vi.fn();
    const innerClaim = trackPress(down, inner, innerLost)!;
    innerClaim.leave();
    const outerClaim = trackPress(down, outer, outerLost)!;
    innerClaim.take();
    expect(outerLost).not.toHaveBeenCalled();
    outerClaim.take();
    expect(innerLost).not.toHaveBeenCalled();
    outer.remove();
  });

  test('none once one inside has taken the press; a new press starts afresh', () => {
    const { outer, inner, down } = setup();
    trackPress(down, inner, vi.fn())!.take();
    expect(trackPress(down, outer, vi.fn())).toBeUndefined();
    // The same pointer's next press, as a mouse's always is
    const next = new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 });
    expect(trackPress(next, outer, vi.fn())).toBeDefined();
    outer.remove();
  });
});
