import { describe, expect, test } from 'vitest';
import { inDocumentOrder } from './document-order';

/** A node at a place in the page, compared by it */
const at = (place: number) =>
  ({
    place,
    compareDocumentPosition: (other: { place: number }) => (other.place > place ? 4 : 2),
  }) as unknown as Node;

describe('inDocumentOrder', () => {
  test('in their elements’ order in the page', () => {
    const items = [
      { name: 'c', element: at(3) },
      { name: 'a', element: at(1) },
      { name: 'b', element: at(2) },
    ];
    expect(inDocumentOrder(items, (item) => item.element).map((item) => item.name)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  test('by the page’s own elements, nested or not', () => {
    const root = document.body.appendChild(document.createElement('div'));
    root.innerHTML = '<p id="a"><span id="b"></span></p><p id="c"></p>';
    const byId = (id: string) => root.querySelector(`#${id}`);
    expect(inDocumentOrder(['c', 'b', 'a'], byId)).toEqual(['a', 'b', 'c']);
    root.remove();
  });

  test('as given while one has no element yet', () => {
    const items = [
      { name: 'b', element: at(2) },
      { name: 'a', element: null },
    ];
    expect(inDocumentOrder(items, (item) => item.element).map((item) => item.name)).toEqual([
      'b',
      'a',
    ]);
  });
});
