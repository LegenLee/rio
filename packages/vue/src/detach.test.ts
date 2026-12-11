import {
  attachListItem,
  attachSelect,
  attachSlider,
  attachSnackbarHost,
  attachTimePicker,
  createSnackbarQueue,
  type SnackbarClearance,
} from '@rio-m3e/core';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

// A DOM behavior that reports what it measures reports it gone as it detaches, so an adapter that
// detaches one and keeps the component, as for a change of element, isn't left with a stale value.
// The overflow primitive's own tests hold it to the same.

/** Puts an element in the page for the test. */
const mount = <T extends HTMLElement>(element: T) => {
  document.body.append(element);
  onTestFinished(() => element.remove());
  return element;
};

describe('detach reports the measurements gone', () => {
  test('a list item, its text’s lines no longer measured', () => {
    const root = mount(document.createElement('div'));
    root.style.inlineSize = '80px';
    const supporting = root.appendChild(document.createElement('div'));
    supporting.className = 'rio-list-item__supporting';
    supporting.style.lineHeight = '20px';
    supporting.textContent = 'Long enough to wrap onto more than one line';
    const reports: (number | undefined)[] = [];
    const handle = attachListItem(root, { onTextLinesChange: (next) => reports.push(next) });
    expect(reports).toHaveLength(1);
    expect(reports[0]).toBeGreaterThan(1);
    handle.detach();
    expect(reports).toEqual([reports[0], undefined]);
  });

  test('a slider, its inset icon no longer on the inactive track', () => {
    const root = mount(document.createElement('div'));
    root.style.setProperty('--rio-slider-icon-padding', '38px');
    const track = root.appendChild(document.createElement('div'));
    track.style.cssText = 'inline-size: 40px; block-size: 4px;';
    const icon = root.appendChild(document.createElement('span'));
    icon.className = 'rio-slider__icon';
    icon.style.cssText = 'display: inline-block; inline-size: 24px; block-size: 24px;';
    const input = root.appendChild(document.createElement('input'));
    input.type = 'range';
    const reports: boolean[] = [];
    const handle = attachSlider(root, {
      inputs: [input],
      values: () => [50],
      range: () => ({ min: 0, max: 100, step: 1 }),
      vertical: () => false,
      blocked: () => false,
      onMove: () => {},
      activeTrack: () => track,
      onIconInactiveChange: (next) => reports.push(next),
    });
    expect(reports).toEqual([true]);
    handle.detach();
    expect(reports).toEqual([true, false]);
  });

  test('a select, no labels read from its options', () => {
    const container = mount(document.createElement('div'));
    const field = container.appendChild(document.createElement('div'));
    const listbox = mount(document.createElement('div'));
    const option = listbox.appendChild(document.createElement('button'));
    option.setAttribute('role', 'option');
    option.innerHTML = '<span class="rio-menu-item__label"> Small </span>';
    const native = mount(document.createElement('select'));
    const reports: string[][] = [];
    const handle = attachSelect(
      { container, field, listbox, native },
      {
        disabled: () => false,
        selected: () => [],
        onOpenChange: () => {},
        onNativeChange: () => {},
        onLabelsChange: (labels) => reports.push([...labels.values()]),
      },
    );
    expect(reports).toEqual([['Small']]);
    handle.detach();
    expect(reports).toEqual([['Small'], []]);
  });

  test('a time picker, no number hovered', () => {
    const root = mount(document.createElement('div'));
    const dial = root.appendChild(document.createElement('div'));
    dial.className = 'rio-time-picker__dial';
    dial.dataset.selection = 'hour';
    dial.style.cssText = 'inline-size: 256px; block-size: 256px;';
    const reports: (number | undefined)[] = [];
    const handle = attachTimePicker(root, {
      selection: () => 'hour',
      hourCycle: () => 12,
      onPick: () => {},
      onPeriod: () => {},
      onHoveredChange: (next) => reports.push(next),
    });
    const box = dial.getBoundingClientRect();
    // Straight right of the center: 3 o'clock
    dial.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        pointerType: 'mouse',
        clientX: box.left + box.width * 0.9,
        clientY: box.top + box.height / 2,
      }),
    );
    expect(reports).toEqual([3]);
    handle.detach();
    expect(reports).toEqual([3, undefined]);
  });

  test('a snackbar host, nothing announced and nothing kept clear of', async () => {
    const root = mount(document.createElement('div'));
    root.popover = 'manual';
    root.style.cssText = 'inline-size: 200px; block-size: 48px;';
    const anchor = mount(document.createElement('div'));
    anchor.style.cssText = 'position: fixed; inset: auto 0 0; block-size: 50px;';
    const announcements: string[] = [];
    const clearances: SnackbarClearance[] = [];
    let sync = () => {};
    const queue = createSnackbarQueue({ onChange: () => sync() });
    const handle = attachSnackbarHost(root, {
      queue,
      placement: () => ({ offset: 16, anchor }),
      onAnnouncementChange: (message) => announcements.push(message),
      onClearanceChange: (clearance) => clearances.push(clearance),
    });
    sync = () => handle.sync();
    void queue.show({ message: 'Saved' });
    await vi.waitFor(() => expect(announcements.at(-1)).toBe('Saved'));
    expect(clearances.at(-1)?.lift).toBe(50);
    handle.detach();
    expect(announcements.at(-1)).toBe('');
    expect(clearances.at(-1)).toEqual({ lift: 0, start: 0, end: 0 });
  });
});
