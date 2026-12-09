import { afterEach, describe, expect, test } from 'vitest';
import { zoomOf } from './zoom';

const made: Element[] = [];
const add = <E extends Element>(el: E) => {
  document.body.append(el);
  made.push(el);
  return el;
};

afterEach(() => {
  for (const el of made.splice(0)) el.remove();
});

describe('zoomOf', () => {
  test('1 without a zoom', () => {
    expect(zoomOf(add(document.createElement('div')))).toBe(1);
  });

  test('every zoom around the element, multiplied', () => {
    const outer = add(document.createElement('div'));
    outer.style.zoom = '2';
    const inner = outer.appendChild(document.createElement('div'));
    inner.style.zoom = '1.5';
    expect(zoomOf(outer)).toBe(2);
    expect(zoomOf(inner)).toBe(3);
  });

  test('1 where the browser has no currentCSSZoom', () => {
    const el = add(document.createElement('div'));
    el.style.zoom = '2';
    Object.defineProperty(el, 'currentCSSZoom', { value: undefined });
    expect(zoomOf(el)).toBe(1);
  });
});
