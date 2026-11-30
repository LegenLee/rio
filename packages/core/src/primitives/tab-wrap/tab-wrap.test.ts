import { afterEach, describe, expect, test } from 'vitest';
import { wrapTab } from './tab-wrap';

const container = (html: string) => {
  const element = document.createElement('div');
  element.innerHTML = html;
  document.body.append(element);
  return element;
};

const tab = (target: Element, shiftKey = false) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
};

afterEach(() => document.body.replaceChildren());

describe('wrapTab', () => {
  const setup = () => {
    const root = container('<button>first</button><button>middle</button><button>last</button>');
    root.addEventListener('keydown', (event) => wrapTab(root, event));
    const [first, middle, last] = root.querySelectorAll('button');
    return { first: first!, middle: middle!, last: last! };
  };

  test('from the last element, Tab goes round to the first', () => {
    const { first, last } = setup();
    last.focus();
    expect(tab(last).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);
  });

  test('from the first element, Shift+Tab goes round to the last', () => {
    const { first, last } = setup();
    first.focus();
    expect(tab(first, true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(last);
  });

  test('between the edges, Tab is left to the browser', () => {
    const { middle } = setup();
    middle.focus();
    expect(tab(middle).defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(middle);
  });

  test('with nothing to move to, the focus stays', () => {
    const root = container('<p tabindex="-1">text</p>');
    root.addEventListener('keydown', (event) => wrapTab(root, event));
    const text = root.querySelector('p')!;
    text.focus();
    expect(tab(text).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(text);
  });
});
