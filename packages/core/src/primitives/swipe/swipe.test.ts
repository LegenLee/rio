import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { swipeRest } from '../../utils/swipe';
import {
  attachSwipe,
  type SwipeHandle,
  type SwipeMode,
  type SwipeSide,
  type SwipeWidths,
} from './swipe';

let handle: SwipeHandle | undefined;
let root: HTMLElement;
const state: { revealed: SwipeSide | undefined; widths: SwipeWidths } = {
  revealed: undefined,
  widths: {},
};

/** Two 40px actions on each side given, so each side opens 80px; the item is 300px wide. */
const setup = ({
  sides = ['start', 'end'] as SwipeSide[],
  mode = 'reveal' as SwipeMode,
  revealed = undefined as SwipeSide | undefined,
  dir = 'ltr',
  mouse = false,
  disabled = false,
} = {}) => {
  root = document.createElement('div');
  root.dataset.swipe = mode;
  root.dir = dir;
  root.style.cssText = 'position: relative; width: 300px; height: 56px;';
  for (const side of sides) {
    const actions = document.createElement('div');
    actions.dataset.swipeActions = side;
    actions.style.cssText = 'position: absolute; display: flex; inset-block: 0;';
    for (const label of ['A', 'B']) {
      const button = document.createElement('button');
      button.textContent = label;
      button.style.cssText = 'flex: none; width: 40px; margin: 0; padding: 0; border: 0;';
      actions.append(button);
    }
    root.append(actions);
  }
  document.body.append(root);
  state.revealed = revealed;
  state.widths = {};
  const callbacks = {
    onRevealedChange: vi.fn((side: SwipeSide | undefined) => (state.revealed = side)),
    onWidthsChange: vi.fn((widths: SwipeWidths) => (state.widths = widths)),
    onDismiss: vi.fn(),
  };
  handle = attachSwipe(root, {
    mode: () => mode,
    revealed: () => state.revealed,
    mouse: () => mouse,
    disabled: () => disabled,
    ...callbacks,
  });
  return callbacks;
};

const pointer = (type: string, clientX: number, clientY = 20) =>
  root.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 3,
      pointerType: 'touch',
      clientX,
      clientY,
    }),
  );

/** A mouse's event on `target`, its main button held but on its up, as a browser sends it */
const mouse = (type: string, clientX: number, target: Element = root) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 1,
      pointerType: 'mouse',
      clientX,
      clientY: 20,
      button: type === 'pointermove' ? -1 : 0,
      buttons: type === 'pointerup' ? 0 : 1,
    }),
  );

/**
 * A trackpad's wheel event on `target`, which the browser lets be cancelled unless `cancelable`
 * says otherwise; `momentum` as Chromium flags the events after the fingers lift
 */
const wheel = (
  deltaX: number,
  deltaY = 0,
  {
    target = root as Element,
    momentum = false,
    ...init
  }: WheelEventInit & { target?: Element; momentum?: boolean } = {},
) => {
  const event = new WheelEvent('wheel', {
    bubbles: true,
    cancelable: true,
    deltaX,
    deltaY,
    ...init,
  });
  if (momentum) Object.defineProperty(event, 'momentum', { value: true });
  target.dispatchEvent(event);
  return event;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Long enough without a wheel event that a scroll ends, and the next event starts one */
const pause = () => wait(110);

/**
 * Swipes by `dx` in steps, and lets go: at once, a fling, or after holding still, so the release
 * is slow and it goes to the nearest stop.
 */
const swipe = async (dx: number, { hold = true } = {}) => {
  pointer('pointerdown', 100);
  for (let step = 1; step <= 4; step++) pointer('pointermove', 100 + (dx * step) / 4);
  if (hold) await wait(130);
  pointer('pointerup', 100 + dx);
};

/** Springs that take some 100ms to open the actions, or to close them */
const useSprings = () => {
  for (const scheme of ['', 'standard-']) {
    root.style.setProperty(`--rio-motion-${scheme}fast-spatial-damping`, '1');
    root.style.setProperty(`--rio-motion-${scheme}fast-spatial-stiffness`, '2000');
  }
};

const offset = () => root.style.getPropertyValue('--rio-swipe-offset');

/** Renders where the item rests, as an adapter's parts do, and syncs. */
const render = () => {
  const rest = swipeRest(state.revealed, state.widths);
  if (rest) root.style.setProperty('--rio-swipe-rest', rest);
  else root.style.removeProperty('--rio-swipe-rest');
  handle!.sync();
};

afterEach(() => {
  handle?.detach();
  handle = undefined;
  root?.remove();
});

describe('attachSwipe', () => {
  test('follows the finger, and opens the start’s actions past halfway', async () => {
    const { onRevealedChange } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(root.dataset.swiping).toBe('');
    expect(offset()).toBe('30px');
    pointer('pointermove', 150);
    await wait(130);
    pointer('pointerup', 150);
    // No spring in the theme: it goes there at once.
    expect(offset()).toBe('80px');
    expect(onRevealedChange).toHaveBeenCalledWith('start');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('short of halfway, and slow, it goes back', async () => {
    const { onRevealedChange } = setup();
    await swipe(-30);
    expect(offset()).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
  });

  test('a quick swipe opens the actions however short', async () => {
    const { onRevealedChange } = setup();
    await swipe(-30, { hold: false });
    expect(offset()).toBe('-80px');
    expect(onRevealedChange).toHaveBeenCalledWith('end');
  });

  test('goes 16px past its actions at most', () => {
    setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 290);
    expect(offset()).toBe('96px');
    pointer('pointercancel', 290);
  });

  test('a side without actions doesn’t move', () => {
    setup({ sides: ['end'] });
    pointer('pointerdown', 100);
    pointer('pointermove', 160);
    expect(offset()).toBe('0px');
    pointer('pointermove', 40);
    expect(offset()).toBe('-60px');
    pointer('pointercancel', 40);
  });

  test('without actions, it takes no swipes', () => {
    setup({ sides: [] });
    pointer('pointerdown', 100);
    pointer('pointermove', 160);
    expect('swiping' in root.dataset).toBe(false);
  });

  test('a press that sets off up or down is left to the page', () => {
    setup();
    pointer('pointerdown', 100, 20);
    pointer('pointermove', 103, 40);
    pointer('pointermove', 160, 44);
    expect(offset()).toBe('');
  });

  test('open, a swipe back closes it', async () => {
    const { onRevealedChange } = setup({ revealed: 'start' });
    expect(offset()).toBe('80px');
    await swipe(-70);
    expect(offset()).toBe('');
    expect(onRevealedChange).toHaveBeenCalledWith(undefined);
  });

  test('right to left, a swipe toward the end, to the left, opens the start’s actions', async () => {
    const { onRevealedChange } = setup({ dir: 'rtl' });
    await swipe(-60);
    expect(offset()).toBe('80px');
    expect(onRevealedChange).toHaveBeenCalledWith('start');
  });

  test('follows the adapter, as the app closing it after an action', () => {
    const { onRevealedChange } = setup();
    state.revealed = 'end';
    handle!.sync();
    expect(offset()).toBe('-80px');
    state.revealed = undefined;
    handle!.sync();
    expect(offset()).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
  });

  test('swiped away, it reports the side, and comes back if the app keeps it', async () => {
    const { onDismiss } = setup({ mode: 'dismiss' });
    pointer('pointerdown', 100);
    pointer('pointermove', 280);
    expect(root.style.getPropertyValue('--rio-swipe-fade')).not.toBe('');
    await wait(130);
    pointer('pointerup', 280);
    expect(onDismiss).toHaveBeenCalledWith('start');
    expect(offset()).toBe('300px');
    await vi.waitFor(() => expect(offset()).toBe(''));
    expect(root.style.getPropertyValue('--rio-swipe-fade')).toBe('');
  });

  test('swiped away and taken out, it stays away', async () => {
    const { onDismiss } = setup({ mode: 'dismiss' });
    onDismiss.mockImplementation(() => handle!.detach());
    await swipe(-200);
    expect(onDismiss).toHaveBeenCalledWith('end');
    await wait(50);
    expect(root.isConnected).toBe(true);
    expect(offset()).toBe('');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('to swipe away, it goes past halfway; short of it, it goes back', async () => {
    const { onDismiss } = setup({ mode: 'dismiss' });
    await swipe(120);
    expect(offset()).toBe('');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test('revealing and dismissing: a quick swipe from rest opens the actions', async () => {
    const { onDismiss, onRevealedChange } = setup({ mode: 'reveal-dismiss' });
    await swipe(-250, { hold: false });
    expect(offset()).toBe('-80px');
    expect(onRevealedChange).toHaveBeenCalledWith('end');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test('revealing and dismissing: swiped on past the actions, it goes away', async () => {
    const { onDismiss } = setup({ mode: 'reveal-dismiss', revealed: 'end' });
    await swipe(-140);
    expect(onDismiss).toHaveBeenCalledWith('end');
  });

  test('springs to its stop with the theme’s springs, moving until it rests', async () => {
    const { onRevealedChange } = setup();
    for (const [name, value] of Object.entries({
      '--rio-motion-fast-spatial-damping': '0.6',
      '--rio-motion-fast-spatial-stiffness': '800',
      '--rio-motion-standard-fast-spatial-damping': '0.9',
      '--rio-motion-standard-fast-spatial-stiffness': '1400',
    }))
      root.style.setProperty(name, value);
    await swipe(50);
    expect(root.dataset.swiping).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(onRevealedChange).toHaveBeenCalledWith('start'));
    expect(offset()).toBe('80px');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('at rest, it holds where it is until the parts render it, and then gives way', async () => {
    const { onWidthsChange } = setup({ sides: ['start'] });
    expect(onWidthsChange).not.toHaveBeenCalled();
    await swipe(60);
    expect(onWidthsChange).toHaveBeenCalledWith({ start: 80 });
    expect(offset()).toBe('80px');
    render();
    expect(root.style.getPropertyValue('--rio-swipe-rest')).toBe('80px');
    expect(offset()).toBe('');
    // A render that leaves it out puts it back: where the item is stays the swipe's.
    root.style.removeProperty('--rio-swipe-rest');
    handle!.sync();
    expect(offset()).toBe('80px');
  });

  describe('its actions change size, with no render', () => {
    const buttonsOf = (side: SwipeSide) => [
      ...root.querySelectorAll<HTMLElement>(`[data-swipe-actions="${side}"] button`),
    ];
    /** Makes each action of a side `width` px wide, where they were 40px, as a stylesheet would */
    const resize = (side: SwipeSide, width: number) => {
      for (const button of buttonsOf(side)) button.style.width = `${width}px`;
    };
    test('open, the item moves to their new width, narrower or wider', async () => {
      const { onWidthsChange, onRevealedChange } = setup({ revealed: 'end' });
      render();
      // Past the observers' first calls, which tell the sizes as they start
      await wait(50);
      for (const width of [30, 50]) {
        resize('end', width);
        await vi.waitFor(() => expect(offset()).toBe(`${-2 * width}px`));
        expect(onWidthsChange).toHaveBeenLastCalledWith({ start: 80, end: 2 * width });
        // The parts render it, and the swipe gives way.
        render();
        expect(offset()).toBe('');
      }
      expect(onRevealedChange).not.toHaveBeenCalled();
    });

    test.each([
      ['the first', 0],
      ['the last', 1],
    ])('any one of them moves it: %s', async (_, index) => {
      setup({ revealed: 'end' });
      await wait(50);
      buttonsOf('end')[index]!.style.width = '30px';
      await vi.waitFor(() => expect(offset()).toBe('-70px'));
    });

    test.each([
      ['the first', 0],
      ['the last', 1],
    ])('%s hidden, and shown again, moves it too', async (_, index) => {
      setup({ revealed: 'end' });
      const button = buttonsOf('end')[index]!;
      // Hidden at a render, and then with none
      button.style.display = 'none';
      handle!.sync();
      expect(offset()).toBe('-40px');
      for (const [display, width] of [
        ['', 80],
        ['none', 40],
        ['', 80],
      ] as const) {
        await wait(50);
        button.style.display = display;
        await vi.waitFor(() => expect(offset()).toBe(`-${width}px`));
      }
    });

    test('one in an element with no box of its own, as a tooltip’s, moves it too', async () => {
      setup({ revealed: 'end' });
      for (const button of buttonsOf('end')) {
        const wrapper = document.createElement('span');
        wrapper.style.display = 'contents';
        button.replaceWith(wrapper);
        wrapper.append(button);
      }
      render();
      await wait(50);
      resize('end', 30);
      await vi.waitFor(() => expect(offset()).toBe('-60px'));
    });

    test('at rest, it asks for no frames', async () => {
      setup({ revealed: 'end' });
      await wait(50);
      const frames = vi.spyOn(window, 'requestAnimationFrame');
      onTestFinished(() => frames.mockRestore());
      render();
      await wait(50);
      expect(frames).not.toHaveBeenCalled();
    });

    test('opened by a swipe, it does too, whatever the adapter has', async () => {
      const { onRevealedChange } = setup();
      // An app that leaves the open side as it was: that counts at the next render, as before.
      onRevealedChange.mockImplementation(() => undefined);
      await swipe(60);
      expect(offset()).toBe('80px');
      await wait(50);
      resize('start', 30);
      await vi.waitFor(() => expect(offset()).toBe('60px'));
      handle!.sync();
      expect(offset()).toBe('');
    });

    test('on its way to them, it rests at their new width', async () => {
      const { onRevealedChange } = setup();
      useSprings();
      await swipe(60);
      expect(root.dataset.swiping).toBe('');
      resize('start', 30);
      await vi.waitFor(() => expect(onRevealedChange).toHaveBeenCalledWith('start'));
      expect(offset()).toBe('60px');
      expect('swiping' in root.dataset).toBe(false);
    });

    test('under a finger, it stays there, and goes to their new width when let go', async () => {
      setup({ revealed: 'start' });
      pointer('pointerdown', 100);
      pointer('pointermove', 110);
      resize('start', 30);
      await wait(50);
      expect(offset()).toBe('90px');
      pointer('pointerup', 110);
      expect(offset()).toBe('60px');
    });

    test.each(['the app', 'a finger'])('closed by %s, it goes on to its place', async (by) => {
      setup({ revealed: 'start' });
      useSprings();
      if (by === 'a finger') await swipe(-50);
      else {
        state.revealed = undefined;
        handle!.sync();
      }
      expect(root.dataset.swiping).toBe('');
      resize('start', 30);
      await vi.waitFor(() => expect('swiping' in root.dataset).toBe(false));
      await wait(50);
      expect(offset()).toBe('');
      expect(state.revealed).toBeUndefined();
    });

    test('closed, it measures nothing', async () => {
      const { onWidthsChange } = setup();
      resize('start', 30);
      await wait(50);
      expect(onWidthsChange).not.toHaveBeenCalled();
      // Open and closed again, neither
      state.revealed = 'start';
      handle!.sync();
      state.revealed = undefined;
      handle!.sync();
      onWidthsChange.mockClear();
      resize('start', 20);
      await wait(50);
      expect(onWidthsChange).not.toHaveBeenCalled();
      expect(offset()).toBe('');
    });

    test.each([2, 1])(
      'those a render puts in are followed as those before: %i in place of two',
      async (count) => {
        setup({ revealed: 'start' });
        const actions = root.querySelector<HTMLElement>('[data-swipe-actions="start"]')!;
        const others = buttonsOf('start')
          .slice(0, count)
          .map((button) => button.cloneNode(true));
        actions.replaceChildren(...others);
        handle!.sync();
        expect(offset()).toBe(`${count * 40}px`);
        await wait(50);
        resize('start', 30);
        await vi.waitFor(() => expect(offset()).toBe(`${count * 30}px`));
      },
    );

    test('detached, it writes nothing more', async () => {
      const { onWidthsChange } = setup({ revealed: 'start' });
      await wait(50);
      resize('start', 30);
      // Between the change's observer and the frame after it
      await new Promise<void>((resolve) => {
        const observer = new ResizeObserver(() => {
          observer.disconnect();
          handle!.detach();
          resolve();
        });
        observer.observe(root);
      });
      onWidthsChange.mockClear();
      await wait(50);
      expect(offset()).toBe('');
      expect(onWidthsChange).not.toHaveBeenCalled();
    });
  });

  describe('an adapter that renders at once, as the swipe reports', () => {
    // Springs or none, the actions as wide as they were or narrower once it gets there
    const CASES = [
      { springs: false, width: 40 },
      { springs: true, width: 40 },
      { springs: true, width: 30 },
    ];
    /** Swipes it by `dx`, the start's actions `width` px wide each as it lets go, until it rests */
    const swipeTo = async (dx: number, { springs, width }: (typeof CASES)[number]) => {
      if (springs) useSprings();
      await swipe(dx);
      for (const button of root.querySelectorAll<HTMLElement>('button')) {
        button.style.width = `${width}px`;
      }
      await vi.waitFor(() => expect('swiping' in root.dataset).toBe(false));
      await wait(50);
    };

    test.each(CASES)('keeps it open: %o', async (options) => {
      const { onRevealedChange } = setup();
      onRevealedChange.mockImplementation((side) => {
        state.revealed = side;
        render();
        return side;
      });
      await swipeTo(60, options);
      expect(root.style.getPropertyValue('--rio-swipe-rest')).toBe(`${2 * options.width}px`);
      expect(offset()).toBe('');
      expect(onRevealedChange).toHaveBeenCalledOnce();
    });

    test.each(CASES)('keeps it closed, the side it opened refused: %o', async (options) => {
      const { onRevealedChange } = setup();
      onRevealedChange.mockImplementation((side) => {
        handle!.sync();
        return side;
      });
      await swipeTo(60, options);
      expect(offset()).toBe('');
      expect(onRevealedChange).toHaveBeenCalledOnce();
    });

    test('takes it out: the swipe writes nothing more', async () => {
      const { onRevealedChange } = setup();
      onRevealedChange.mockImplementation((side) => {
        handle!.detach();
        return side;
      });
      await swipe(60);
      expect(onRevealedChange).toHaveBeenCalledWith('start');
      expect(offset()).toBe('');
    });
  });

  test('a mouse doesn’t swipe it, unless `mouse` says so', () => {
    setup();
    mouse('pointerdown', 100);
    mouse('pointermove', 130);
    expect('swiping' in root.dataset).toBe(false);
    mouse('pointerup', 130);
  });

  test('with `mouse`, a mouse swipes it, but a press in a field whose drag is its own doesn’t', () => {
    setup({ mouse: true });
    mouse('pointerdown', 100);
    mouse('pointermove', 130);
    expect(offset()).toBe('30px');
    mouse('pointercancel', 130);

    const field = document.createElement('input');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    root.append(field, checkbox);
    mouse('pointerdown', 100, field);
    mouse('pointermove', 150, field);
    expect('dragging' in root.dataset).toBe(false);
    mouse('pointerup', 150, field);
    // A checkbox has no drag of its own.
    mouse('pointerdown', 100, checkbox);
    mouse('pointermove', 150, checkbox);
    expect(root.dataset.dragging).toBe('');
    mouse('pointercancel', 150, checkbox);
  });

  test('a finger’s or a pen’s press in a field whose drag is its own isn’t the swipe’s either', () => {
    setup();
    const field = document.createElement('input');
    const range = document.createElement('input');
    range.type = 'range';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    root.append(field, range, checkbox);
    const send = (target: Element, pointerType: string, type: string, clientX: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          isPrimary: true,
          pointerId: 3,
          pointerType,
          clientX,
          clientY: 20,
        }),
      );
    for (const pointerType of ['touch', 'pen']) {
      for (const target of [field, range]) {
        send(target, pointerType, 'pointerdown', 100);
        send(target, pointerType, 'pointermove', 150);
        expect('dragging' in root.dataset, `${pointerType} on ${target.type}`).toBe(false);
        send(target, pointerType, 'pointerup', 150);
      }
    }
    // A checkbox has no drag of its own.
    send(checkbox, 'touch', 'pointerdown', 100);
    send(checkbox, 'touch', 'pointermove', 150);
    expect(offset()).toBe('50px');
    send(checkbox, 'touch', 'pointercancel', 150);
  });

  test('detaching takes off what it wrote, and reports the widths gone', () => {
    const { onWidthsChange } = setup({ revealed: 'start' });
    expect(offset()).toBe('80px');
    expect(onWidthsChange).toHaveBeenCalledWith({ start: 80, end: 80 });
    handle!.detach();
    expect(offset()).toBe('');
    expect(onWidthsChange).toHaveBeenLastCalledWith({});
  });
});

describe('attachSwipe: a trackpad’s sideways scroll', () => {
  test('cancelled while it tells, followed once it goes sideways, then to the nearest stop', async () => {
    const { onRevealedChange } = setup();
    await pause();
    const first = wheel(-2);
    expect(first.defaultPrevented).toBe(true);
    expect('swiping' in root.dataset).toBe(false);
    // 5px sideways: past the 4px it tells by, so it takes it all, and the item follows.
    expect(wheel(-3).defaultPrevented).toBe(true);
    expect(root.dataset.swiping).toBe('');
    expect(offset()).toBe('5px');
    wheel(-40);
    expect(offset()).toBe('45px');
    await wait(50);
    expect(onRevealedChange).not.toHaveBeenCalled();
    await wait(80);
    expect(offset()).toBe('80px');
    expect(onRevealedChange).toHaveBeenCalledWith('start');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('a scroll longer than 100ms is followed to its last event, and lets go once', async () => {
    const { onRevealedChange } = setup();
    await pause();
    for (let step = 1; step <= 6; step++) {
      expect(wheel(-10).defaultPrevented, `event ${step}`).toBe(true);
      await wait(40);
    }
    // 200ms and more after its first event
    expect(root.dataset.swiping).toBe('');
    expect(offset()).toBe('60px');
    expect(onRevealedChange).not.toHaveBeenCalled();
    await pause();
    expect(onRevealedChange).toHaveBeenCalledTimes(1);
    expect(onRevealedChange).toHaveBeenCalledWith('start');
  });

  test('short of halfway it goes back, however fast', async () => {
    const { onRevealedChange } = setup();
    await pause();
    wheel(30);
    expect(offset()).toBe('-30px');
    await pause();
    expect(offset()).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
  });

  test('one scroll reaches the next stop at most, and 16px past actions it opens', async () => {
    const { onRevealedChange, onDismiss } = setup({ mode: 'reveal-dismiss' });
    await pause();
    wheel(-300);
    expect(offset()).toBe('96px');
    await pause();
    expect(onRevealedChange).toHaveBeenLastCalledWith('start');
    render();
    // From the actions, away is the next.
    await pause();
    wheel(-300);
    expect(offset()).toBe('300px');
    await pause();
    expect(onDismiss).toHaveBeenCalledWith('start');
  });

  test('turned back, it goes no further than the stop on the other side of where it started', async () => {
    setup({ revealed: 'start' });
    await pause();
    wheel(20);
    expect(offset()).toBe('60px');
    wheel(200);
    expect(offset()).toBe('0px');
    await pause();
    render();
    // From its place, its actions on either side, and past them
    await pause();
    wheel(-50);
    wheel(200);
    expect(offset()).toBe('-96px');
    await pause();
  });

  test('a scroll that goes up or down is the page’s', async () => {
    setup();
    await pause();
    // Cancelled while it tells, up to 4px, and not after
    expect(wheel(0, 3).defaultPrevented).toBe(true);
    expect(wheel(0, 30).defaultPrevented).toBe(false);
    expect(wheel(-50).defaultPrevented).toBe(false);
    expect(offset()).toBe('');
    expect('swiping' in root.dataset).toBe(false);
    // As far up or down as sideways
    await pause();
    expect(wheel(-5, 5).defaultPrevented).toBe(false);
    expect(offset()).toBe('');
  });

  test('a still finger’s events, under 4px before the scroll ends, start none', async () => {
    const { onRevealedChange } = setup();
    for (let i = 0; i < 2; i++) {
      await pause();
      wheel(1.09);
      wheel(1.09);
      wheel(1.09);
    }
    await pause();
    expect(offset()).toBe('');
    expect('swiping' in root.dataset).toBe(false);
    expect(onRevealedChange).not.toHaveBeenCalled();
  });

  test('a modifier key, Shift included, leaves the scroll to the page', async () => {
    setup();
    for (const key of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
      await pause();
      expect(wheel(-50, 0, { [key]: true }).defaultPrevented).toBe(false);
      expect(wheel(-50).defaultPrevented).toBe(false);
      expect(offset()).toBe('');
    }
  });

  test('a scroll that went on from one elsewhere in the page within 100ms is the page’s', async () => {
    setup();
    await pause();
    wheel(0, 40, { target: document.body });
    expect(wheel(-50).defaultPrevented).toBe(false);
    expect(offset()).toBe('');
    // After a pause, a new scroll
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(true);
    expect(offset()).toBe('50px');
    await pause();
  });

  test('another swipe detached, it still tells the first of a scroll from what goes on', async () => {
    setup();
    const other = document.body.appendChild(document.createElement('div'));
    const otherHandle = attachSwipe(other, {
      mode: () => 'reveal',
      revealed: () => undefined,
      onRevealedChange: () => {},
      onWidthsChange: () => {},
      onDismiss: () => {},
    });
    otherHandle.detach();
    other.remove();
    await pause();
    wheel(0, 40, { target: document.body });
    expect(wheel(-50).defaultPrevented).toBe(false);
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(true);
    expect(offset()).toBe('50px');
    await pause();
  });

  test('the last swipe detached stops listening to the page’s wheel events', () => {
    const remove = vi.spyOn(document, 'removeEventListener');
    onTestFinished(() => remove.mockRestore());
    setup();
    const other = document.body.appendChild(document.createElement('div'));
    const otherHandle = attachSwipe(other, {
      mode: () => 'reveal',
      revealed: () => undefined,
      onRevealedChange: () => {},
      onWidthsChange: () => {},
      onDismiss: () => {},
    });
    const stopsListening = () =>
      remove.mock.calls.some(
        ([type, , options]) =>
          type === 'wheel' && (options as EventListenerOptions | undefined)?.capture === true,
      );
    otherHandle.detach();
    other.remove();
    expect(stopsListening()).toBe(false);
    handle!.detach();
    handle = undefined;
    expect(stopsListening()).toBe(true);
  });

  test('a scroll the browser doesn’t let it cancel is the page’s, all of it', async () => {
    setup();
    await pause();
    expect(wheel(-50, 0, { cancelable: false }).defaultPrevented).toBe(false);
    expect(wheel(-50).defaultPrevented).toBe(false);
    expect(offset()).toBe('');
  });

  test('a scroll from what inside takes it, or from an overlay inside, is theirs', async () => {
    setup();
    const field = document.createElement('input');
    const taker = document.createElement('div');
    taker.addEventListener('wheel', (event) => event.preventDefault());
    const scroller = document.createElement('div');
    scroller.style.cssText = 'overflow-x: auto; width: 50px;';
    const wide = document.createElement('div');
    wide.style.cssText = 'width: 200px; height: 10px;';
    scroller.append(wide);
    const menu = document.createElement('div');
    menu.popover = 'auto';
    const inMenu = document.createElement('span');
    menu.append(inMenu);
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    root.append(field, taker, scroller, menu, checkbox);
    for (const target of [field, taker, wide, inMenu]) {
      await pause();
      wheel(-50, 0, { target });
      expect(offset()).toBe('');
    }
    // A checkbox doesn't scroll.
    await pause();
    wheel(-50, 0, { target: checkbox });
    expect(offset()).toBe('50px');
    await pause();
  });

  test('disabled, or without actions, it takes no scroll', async () => {
    setup({ disabled: true });
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(false);
    handle!.detach();
    root.remove();

    setup({ sides: [] });
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(false);
    handle!.detach();
    root.remove();

    setup();
    root.setAttribute('aria-disabled', 'true');
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(false);
  });

  test('Chromium’s momentum lets it go at once, and the rest of it is cancelled', async () => {
    const { onRevealedChange } = setup();
    await pause();
    wheel(-50);
    expect(wheel(-20, 0, { momentum: true }).defaultPrevented).toBe(true);
    expect(offset()).toBe('80px');
    expect(onRevealedChange).toHaveBeenCalledWith('start');
    expect(wheel(-20).defaultPrevented).toBe(true);
    expect(offset()).toBe('80px');
    await pause();
    expect(onRevealedChange).toHaveBeenCalledOnce();
  });

  test('momentum starts no scroll', async () => {
    setup();
    await pause();
    expect(wheel(-50, 0, { momentum: true }).defaultPrevented).toBe(false);
    expect(offset()).toBe('');
  });

  test('right to left, a scroll toward the left moves it toward the end, to the right', async () => {
    const { onRevealedChange } = setup({ dir: 'rtl' });
    await pause();
    wheel(-50);
    expect(offset()).toBe('-50px');
    await pause();
    expect(onRevealedChange).toHaveBeenCalledWith('end');
  });

  test('a wheel that counts in lines moves it 16px a line', async () => {
    setup();
    await pause();
    wheel(-3, 0, { deltaMode: WheelEvent.DOM_DELTA_LINE });
    expect(offset()).toBe('48px');
    await pause();
  });

  test('a wheel that counts in pages moves it the item’s width a page', async () => {
    setup();
    await pause();
    wheel(-0.25, 0, { deltaMode: WheelEvent.DOM_DELTA_PAGE });
    expect(offset()).toBe('75px');
    await pause();
  });

  test('under a CSS zoom, it moves in its own px', async () => {
    setup();
    root.style.zoom = '2';
    await pause();
    wheel(-60);
    expect(offset()).toBe('30px');
    await pause();
  });

  test('a finger takes it from a scroll, and what comes on of the scroll is the page’s', async () => {
    setup();
    await pause();
    wheel(-50);
    pointer('pointerdown', 100);
    pointer('pointermove', 120);
    expect(offset()).toBe('70px');
    expect(wheel(-10).defaultPrevented).toBe(false);
    expect(offset()).toBe('70px');
    await pause();
    // The finger has it still.
    expect(offset()).toBe('70px');
    pointer('pointercancel', 120);
  });

  test('while a finger drags it, a scroll is the page’s', async () => {
    setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(false);
    expect(offset()).toBe('30px');
    pointer('pointercancel', 130);
  });

  test('caught on its way back to its actions from further out, a scroll goes no further back than them', async () => {
    setup({ mode: 'reveal-dismiss', sides: ['start'] });
    root.style.setProperty('--rio-motion-fast-spatial-damping', '1');
    root.style.setProperty('--rio-motion-fast-spatial-stiffness', '40');
    // Let go at 150px, slowly: it goes back to its actions, at 80px.
    await swipe(50);
    pointer('pointerdown', 100);
    pointer('pointermove', 170);
    await wait(130);
    pointer('pointerup', 170);
    await pause();
    expect(parseFloat(offset())).toBeGreaterThan(80);
    wheel(200);
    expect(offset()).toBe('80px');
    await pause();
  });

  test('caught past where a scroll can take it, as its actions narrowed, it stays where it is', async () => {
    setup({ revealed: 'start' });
    root.style.setProperty('--rio-motion-standard-fast-spatial-damping', '1');
    root.style.setProperty('--rio-motion-standard-fast-spatial-stiffness', '10');
    // The app closes it: on its way back, slowly, its actions narrow to half, open at 40px, and
    // 16px past them at most.
    state.revealed = undefined;
    handle!.sync();
    for (const button of root.querySelectorAll<HTMLElement>(
      '[data-swipe-actions="start"] button',
    )) {
      button.style.width = '20px';
    }
    await pause();
    const caught = parseFloat(offset());
    expect(caught).toBeGreaterThan(56);
    wheel(-10);
    expect(parseFloat(offset())).toBeCloseTo(caught, 0);
    await pause();
  });

  test('a scroll that comes on catches it as it moves', async () => {
    setup();
    root.style.setProperty('--rio-motion-fast-spatial-damping', '1');
    root.style.setProperty('--rio-motion-fast-spatial-stiffness', '40');
    await pause();
    wheel(-50);
    await pause();
    // On its way to its actions, slowly
    expect(root.dataset.swiping).toBe('');
    wheel(-10);
    const caught = parseFloat(offset());
    expect(caught).toBeGreaterThan(50);
    expect(caught).toBeLessThan(80);
    await wait(50);
    expect(parseFloat(offset())).toBe(caught);
    await pause();
  });

  test('detached, it hears no scroll', async () => {
    setup();
    handle!.detach();
    handle = undefined;
    await pause();
    expect(wheel(-50).defaultPrevented).toBe(false);
  });
});
