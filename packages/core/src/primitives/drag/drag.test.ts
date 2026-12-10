import { afterEach, describe, expect, test, vi } from 'vitest';
import { attachDrag, type DragHandle, type DragOptions } from './drag';

let handle: DragHandle | undefined;
let el: HTMLButtonElement;

const setup = (options: Partial<DragOptions> = {}, attrs: Record<string, string> = {}) => {
  el = document.createElement('button');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  const callbacks = { onStart: vi.fn(), onMove: vi.fn(), onEnd: vi.fn(), onCancel: vi.fn() };
  handle = attachDrag(el, { ...callbacks, ...options });
  return callbacks;
};

/** A pointer's event, its button held but on its up, as a browser sends it, or with `buttons` */
const pointer = (
  type: string,
  clientX: number,
  pointerType = 'touch',
  clientY = 0,
  buttons = type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
) =>
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 7,
      pointerType,
      clientX,
      clientY,
      buttons,
    }),
  );

afterEach(() => {
  handle?.detach();
  el?.remove();
});

describe('attachDrag', () => {
  test('starts past the threshold and reports the distance and direction', () => {
    const { onStart, onMove, onEnd } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 104);
    expect(onStart).not.toHaveBeenCalled();

    pointer('pointermove', 130);
    expect(onStart).toHaveBeenCalledOnce();
    expect(el.dataset.dragging).toBe('');
    expect(onMove).toHaveBeenLastCalledWith(expect.objectContaining({ dx: 30 }));

    pointer('pointerup', 140);
    expect(onEnd).toHaveBeenCalledWith(expect.objectContaining({ dx: 40 }));
    expect(onEnd.mock.calls[0]![0].velocityX).toBeGreaterThan(0);
    expect('dragging' in el.dataset).toBe(false);
  });

  test('starts before the element is marked, so what shows is still where its motion took it', () => {
    const marked: boolean[] = [];
    setup({ onStart: () => marked.push('dragging' in el.dataset) });
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(marked).toEqual([false]);
    expect(el.dataset.dragging).toBe('');
  });

  test("under a CSS zoom, reports in the element's own px, past the page's threshold", () => {
    const { onStart, onMove, onEnd } = setup();
    el.style.zoom = '2';
    pointer('pointerdown', 100);
    // 10 of the page's px pass the threshold, though they are 5 of the element's.
    pointer('pointermove', 110);
    expect(onStart).toHaveBeenCalledOnce();
    expect(onMove).toHaveBeenLastCalledWith(expect.objectContaining({ dx: 5 }));
    pointer('pointerup', 140);
    expect(onEnd).toHaveBeenCalledWith(expect.objectContaining({ dx: 20 }));
  });

  test("under a CSS zoom, reports the speed in the element's own px", () => {
    const { onEnd } = setup();
    el.style.zoom = '2';
    const at = (type: string, clientX: number, timeStamp: number) => {
      const event = new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 7 });
      Object.defineProperties(event, {
        pointerType: { value: 'touch' },
        buttons: { value: type === 'pointerup' ? 0 : 1 },
        clientX: { value: clientX },
        timeStamp: { value: timeStamp },
      });
      el.dispatchEvent(event);
    };
    at('pointerdown', 100, 1000);
    at('pointermove', 120, 1025);
    at('pointerup', 140, 1050);
    // 40 of the page's px in 50ms: 800 a second, 400 of the element's
    expect(onEnd.mock.calls[0]![0].velocityX).toBeCloseTo(400);
  });

  test('a mouse drags with its main button only', () => {
    const { onStart } = setup({ pointerTypes: ['mouse'] });
    const press = (button: number) =>
      el.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          isPrimary: true,
          pointerId: 7,
          pointerType: 'mouse',
          button,
          clientX: 100,
        }),
      );
    press(2);
    pointer('pointermove', 130, 'mouse');
    pointer('pointerup', 130, 'mouse');
    expect(onStart).not.toHaveBeenCalled();
    press(0);
    pointer('pointermove', 130, 'mouse');
    expect(onStart).toHaveBeenCalledOnce();
  });

  test('a mouse let go outside before it drags is over: back without a button, nothing drags', () => {
    const { onStart, onMove } = setup({ pointerTypes: ['mouse'] });
    pointer('pointerdown', 100, 'mouse');
    pointer('pointermove', 104, 'mouse');
    // Let go outside the element, before the drag captured the pointer: its up never comes here.
    pointer('pointermove', 130, 'mouse', 0, 0);
    expect(onStart).not.toHaveBeenCalled();
    expect(onMove).not.toHaveBeenCalled();
  });

  test('a new press ends a drag whose up never came, as a cancel', () => {
    const { onCancel, onMove } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(el.dataset.dragging).toBe('');
    pointer('pointerdown', 200);
    expect(onCancel).toHaveBeenCalledOnce();
    // Where the drag last was, standing still: not where the new press is, nor flung
    expect(onCancel).toHaveBeenCalledWith({ dx: 30, dy: 0, velocityX: 0, velocityY: 0 });
    expect('dragging' in el.dataset).toBe(false);
    onMove.mockClear();
    pointer('pointermove', 203);
    expect(onMove).not.toHaveBeenCalled();
  });

  test("a drag ended by a new press, under a CSS zoom, reports in the element's own px", () => {
    const { onCancel } = setup();
    el.style.zoom = '2';
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    pointer('pointerdown', 200);
    expect(onCancel).toHaveBeenCalledWith({ dx: 15, dy: 0, velocityX: 0, velocityY: 0 });
  });

  test('detach takes off the swallowing of the click that follows a drag', () => {
    setup();
    const onClick = vi.fn();
    el.addEventListener('click', onClick);
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    pointer('pointerup', 130);
    handle!.detach();
    handle = undefined;
    el.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a press that barely moves is not a drag', () => {
    const { onStart, onEnd } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 103);
    pointer('pointerup', 103);
    expect(onStart).not.toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();
  });

  test('swallows the click that follows a drag', () => {
    setup();
    const onClick = vi.fn();
    el.addEventListener('click', onClick);
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    pointer('pointerup', 130);
    el.click();
    expect(onClick).not.toHaveBeenCalled();
    el.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a press right after a drag clicks: only the drag’s own click is swallowed', () => {
    setup();
    const onClick = vi.fn();
    el.addEventListener('click', onClick);
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    pointer('pointerup', 130);
    pointer('pointerdown', 130);
    pointer('pointerup', 130);
    el.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('ignores the mouse by default', () => {
    const { onStart } = setup();
    pointer('pointerdown', 100, 'mouse');
    pointer('pointermove', 130, 'mouse');
    expect(onStart).not.toHaveBeenCalled();
  });

  test.each<Record<string, string>>([{ disabled: '' }, { 'aria-disabled': 'true' }])(
    'ignores disabled elements (%o)',
    (attrs) => {
      const { onStart } = setup({}, attrs);
      pointer('pointerdown', 100);
      pointer('pointermove', 130);
      expect(onStart).not.toHaveBeenCalled();
    },
  );

  test('held to an axis, starts only once it moves further along it than across it', () => {
    const { onStart, onMove } = setup({ axis: 'x' });
    pointer('pointerdown', 100, 'touch', 100);
    pointer('pointermove', 106, 'touch', 107);
    expect(onStart).not.toHaveBeenCalled();
    pointer('pointermove', 112, 'touch', 104);
    expect(onStart).toHaveBeenCalledOnce();
    expect(onMove).toHaveBeenLastCalledWith(expect.objectContaining({ dx: 12, dy: 4 }));
  });

  test('held to an axis, a press that sets off across it is never a drag', () => {
    const { onStart } = setup({ axis: 'x' });
    pointer('pointerdown', 100, 'touch', 100);
    pointer('pointermove', 102, 'touch', 110);
    pointer('pointermove', 140, 'touch', 112);
    pointer('pointerup', 140, 'touch', 112);
    expect(onStart).not.toHaveBeenCalled();
  });

  test('takes no drags while `disabled` says so', () => {
    let disabled = true;
    const { onStart } = setup({ disabled: () => disabled });
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(onStart).not.toHaveBeenCalled();
    pointer('pointerup', 130);
    disabled = false;
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(onStart).toHaveBeenCalledOnce();
  });

  test('reports a cancel, for example when the page scrolls', () => {
    const { onEnd, onCancel } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    pointer('pointercancel', 130);
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onEnd).not.toHaveBeenCalled();
  });
});
