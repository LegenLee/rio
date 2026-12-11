import { afterEach, describe, expect, test, vi } from 'vitest';
import { trackPress } from './claim';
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

  test('leaves a press it `skips`', () => {
    const { onStart } = setup({ skips: (event) => event.clientX < 50 });
    pointer('pointerdown', 40);
    pointer('pointermove', 80);
    expect(onStart).not.toHaveBeenCalled();
    pointer('pointerup', 80);
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(onStart).toHaveBeenCalledOnce();
  });

  test('a mouse’s drag lets go of the text its press began to select in the element', () => {
    setup({ pointerTypes: ['mouse', 'touch'] });
    el.textContent = 'Some text';
    const outside = document.createElement('p');
    outside.textContent = 'Other text';
    document.body.append(outside);
    const selection = document.getSelection()!;
    // A finger's drag leaves it.
    selection.selectAllChildren(el);
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(selection.isCollapsed).toBe(false);
    pointer('pointerup', 130);
    pointer('pointerdown', 100, 'mouse');
    pointer('pointermove', 130, 'mouse');
    expect(selection.isCollapsed).toBe(true);
    pointer('pointerup', 130, 'mouse');
    // Text selected elsewhere is not the press's.
    selection.selectAllChildren(outside);
    pointer('pointerdown', 100, 'mouse');
    pointer('pointermove', 130, 'mouse');
    expect(selection.isCollapsed).toBe(false);
    pointer('pointerup', 130, 'mouse');
    selection.removeAllRanges();
    outside.remove();
  });

  test('while it tracks a mouse’s press, the browser’s own drag doesn’t start', () => {
    setup({ pointerTypes: ['mouse', 'touch'] });
    const dragStart = () => {
      const event = new DragEvent('dragstart', { bubbles: true, cancelable: true });
      el.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(dragStart()).toBe(false);
    pointer('pointerdown', 100, 'mouse');
    expect(dragStart()).toBe(true);
    pointer('pointerup', 100, 'mouse');
    expect(dragStart()).toBe(false);
    // A finger's long press may drag an image, as the browser has it.
    pointer('pointerdown', 100);
    expect(dragStart()).toBe(false);
    pointer('pointerup', 100);
  });

  describe('inside another', () => {
    let outer: HTMLElement;
    let outerHandle: DragHandle | undefined;
    const nest = (inner: Partial<DragOptions>, around: Partial<DragOptions>) => {
      outer = document.createElement('div');
      document.body.append(outer);
      const innerCalls = setup(inner);
      outer.append(el);
      const outerCalls = { onStart: vi.fn(), onMove: vi.fn(), onEnd: vi.fn(), onCancel: vi.fn() };
      outerHandle = attachDrag(outer, { ...outerCalls, ...around });
      return { inner: innerCalls, outer: outerCalls };
    };
    /** A pointer's event on the outer element, outside the inner one */
    const onOuter = (type: string, clientX: number, clientY = 0) =>
      outer.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          isPrimary: true,
          pointerId: 7,
          pointerType: 'mouse',
          clientX,
          clientY,
          buttons: type === 'pointerup' ? 0 : 1,
        }),
      );

    afterEach(() => {
      outerHandle?.detach();
      outerHandle = undefined;
      outer?.remove();
    });

    test('the inner one comes first: the outer waits for it, and gives the press up', () => {
      const { inner, outer: around } = nest({ axis: 'x' }, {});
      pointer('pointerdown', 100);
      // Past the outer one's threshold, short of the inner one's along its axis
      pointer('pointermove', 106, 'touch', 6);
      expect(around.onStart).not.toHaveBeenCalled();
      pointer('pointermove', 112, 'touch', 6);
      expect(inner.onStart).toHaveBeenCalledOnce();
      pointer('pointermove', 130, 'touch', 6);
      expect(around.onStart).not.toHaveBeenCalled();
      pointer('pointerup', 130, 'touch', 6);
      expect(around.onEnd).not.toHaveBeenCalled();
    });

    test('a press the inner one leaves is the outer one’s', () => {
      const { inner, outer: around } = nest({ axis: 'x' }, { axis: 'y' });
      pointer('pointerdown', 100, 'touch', 0);
      pointer('pointermove', 100, 'touch', 20);
      expect(inner.onStart).not.toHaveBeenCalled();
      expect(around.onStart).toHaveBeenCalledOnce();
      expect(around.onMove).toHaveBeenLastCalledWith(expect.objectContaining({ dy: 20 }));
      pointer('pointerup', 100, 'touch', 20);
    });

    test('a mouse that left the inner one before it started waits for nothing', () => {
      const { inner, outer: around } = nest(
        { axis: 'x', pointerTypes: ['mouse'] },
        { pointerTypes: ['mouse'] },
      );
      pointer('pointerdown', 100, 'mouse');
      // Over the outer one only, which the inner one doesn't hear
      onOuter('pointermove', 106, 6);
      expect(around.onStart).toHaveBeenCalledOnce();
      // The inner one gave the press up.
      pointer('pointermove', 140, 'mouse');
      expect(inner.onStart).not.toHaveBeenCalled();
      onOuter('pointerup', 140);
    });

    test('a press a behavior inside took already is none of theirs', () => {
      const { inner, outer: around } = nest({}, {});
      const knob = document.createElement('span');
      el.append(knob);
      knob.addEventListener('pointerdown', (event) => trackPress(event, knob, vi.fn())!.take());
      knob.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          isPrimary: true,
          pointerId: 7,
          pointerType: 'touch',
          clientX: 100,
          buttons: 1,
        }),
      );
      pointer('pointermove', 140);
      expect(inner.onStart).not.toHaveBeenCalled();
      expect(around.onStart).not.toHaveBeenCalled();
      pointer('pointerup', 140);
    });

    test('a behavior around it that takes the press first, as a long press, ends its press', () => {
      const { inner } = nest({}, { pointerTypes: [] });
      let claim: ReturnType<typeof trackPress>;
      outer.addEventListener('pointerdown', (event) => (claim = trackPress(event, outer, vi.fn())));
      pointer('pointerdown', 100);
      pointer('pointermove', 104);
      claim!.take();
      pointer('pointermove', 140);
      expect(inner.onStart).not.toHaveBeenCalled();
      pointer('pointerup', 140);
    });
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
