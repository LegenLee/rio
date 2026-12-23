import { afterEach, describe, expect, test } from 'vitest';
import { FOCUSABLE_SELECTOR } from '../../utils/focus';
import { FIELD_SELECTOR, TEXT_ENTRY_SELECTOR } from '../../utils/keyboard';
import {
  attachFocusWithin,
  focusIsNowhere,
  hasBox,
  isRadio,
  isVisible,
  tabbablesIn,
} from './focus';

let root: HTMLElement;
/** Puts `html` in a new element in the page. */
const mount = (html: string) => {
  root = document.createElement('div');
  root.innerHTML = html;
  document.body.append(root);
  return root;
};
const ids = (elements: Element[]) => elements.map((element) => element.id);

afterEach(() => root?.remove());

describe('tabbablesIn', () => {
  test('what Tab stops at, in order', () => {
    mount(`
      <button id="a">A</button>
      <a id="link" href="#x">Link</a>
      <a id="no-href">Not a link</a>
      <input id="text">
      <input id="hidden" type="hidden">
      <div id="tabindex" tabindex="0"></div>
      <div id="out" tabindex="-1"></div>
      <div id="editable" contenteditable></div>
      <div id="read-only" contenteditable="false"></div>
      <textarea id="area"></textarea>
    `);
    expect(ids(tabbablesIn(root))).toEqual(['a', 'link', 'text', 'tabindex', 'editable', 'area']);
  });

  test('not what is disabled, inert, or not shown', () => {
    mount(`
      <button id="disabled" disabled>A</button>
      <fieldset disabled><input id="in-fieldset"></fieldset>
      <div inert><button id="inert">B</button></div>
      <button id="none" style="display: none">C</button>
      <button id="invisible" style="visibility: hidden">D</button>
      <button id="shown">E</button>
    `);
    expect(ids(tabbablesIn(root))).toEqual(['shown']);
  });

  test('one radio button of a group: the checked one, or else the first', () => {
    mount(`
      <input id="a1" type="radio" name="a">
      <input id="a2" type="radio" name="a" checked>
      <input id="b1" type="radio" name="b">
      <input id="b2" type="radio" name="b">
      <input id="lone" type="radio">
    `);
    expect(ids(tabbablesIn(root))).toEqual(['a2', 'b1', 'lone']);
  });
});

describe('isVisible', () => {
  test('rendered, and not hidden by `visibility`', () => {
    mount(`
      <span id="shown">A</span>
      <span id="none" style="display: none">B</span>
      <span id="invisible" style="visibility: hidden">C</span>
    `);
    const by = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
    expect(isVisible(by('shown'))).toBe(true);
    expect(isVisible(by('none'))).toBe(false);
    expect(isVisible(by('invisible'))).toBe(false);
  });
});

describe('hasBox', () => {
  test('rendered, whether `visibility` hides it or not', () => {
    mount(`
      <span id="shown">A</span>
      <span id="none" style="display: none">B</span>
      <span id="invisible" style="visibility: hidden">C</span>
    `);
    const by = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
    expect([by('shown'), by('none'), by('invisible')].map(hasBox)).toEqual([true, false, true]);
  });
});

describe('isRadio and FOCUSABLE_SELECTOR', () => {
  test('a radio button, and the elements that take the focus themselves', () => {
    mount(`
      <input id="radio" type="radio">
      <input id="checkbox" type="checkbox">
      <span id="span">A</span>
      <span id="focusable" tabindex="-1">B</span>
    `);
    const by = (id: string) => root.querySelector(`#${id}`)!;
    expect(isRadio(by('radio'))).toBe(true);
    expect(isRadio(by('checkbox'))).toBe(false);
    expect(by('checkbox').matches(FOCUSABLE_SELECTOR)).toBe(true);
    expect(by('focusable').matches(FOCUSABLE_SELECTOR)).toBe(true);
    expect(by('span').matches(FOCUSABLE_SELECTOR)).toBe(false);
  });
});

describe('TEXT_ENTRY_SELECTOR', () => {
  test('the fields whose own keys move a caret or a value, but not a button or a box to check', () => {
    mount(`
      <input id="text">
      <input id="search" type="search">
      <input id="number" type="number">
      <input id="range" type="range">
      <input id="date" type="date">
      <textarea id="textarea"></textarea>
      <select id="select"><option>A</option></select>
      <div id="editable" contenteditable></div>
      <div id="plaintext" contenteditable="plaintext-only"></div>
      <div id="noneditable" contenteditable="false"></div>
      <input id="checkbox" type="checkbox">
      <input id="radio" type="radio">
      <input id="button" type="button">
      <input id="submit" type="submit">
      <input id="reset" type="reset">
      <input id="image" type="image">
      <input id="color" type="color">
      <input id="file" type="file">
      <button id="plain">A</button>
    `);
    const entries = [...root.querySelectorAll('[id]')]
      .filter((element) => element.matches(TEXT_ENTRY_SELECTOR))
      .map((element) => element.id);
    expect(entries).toEqual([
      'text',
      'search',
      'number',
      'range',
      'date',
      'textarea',
      'select',
      'editable',
      'plaintext',
    ]);
  });
});

describe('FIELD_SELECTOR', () => {
  test('fields of every kind, a box to check and a button input too, but not a button', () => {
    mount(`
      <input id="text">
      <input id="range" type="range">
      <textarea id="textarea"></textarea>
      <select id="select"><option>A</option></select>
      <div id="editable" contenteditable></div>
      <div id="noneditable" contenteditable="false"></div>
      <input id="checkbox" type="checkbox">
      <input id="radio" type="radio">
      <input id="submit" type="submit">
      <button id="plain">A</button>
    `);
    const fields = [...root.querySelectorAll('[id]')]
      .filter((element) => element.matches(FIELD_SELECTOR))
      .map((element) => element.id);
    expect(fields).toEqual([
      'text',
      'range',
      'textarea',
      'select',
      'editable',
      'checkbox',
      'radio',
      'submit',
    ]);
  });
});

describe('focusIsNowhere', () => {
  test('on the body, or once the focused element is taken out; not on an element', () => {
    mount('<button id="a">A</button>');
    const button = root.querySelector<HTMLElement>('#a')!;
    button.focus();
    expect(focusIsNowhere(document)).toBe(false);
    button.remove();
    expect(focusIsNowhere(document)).toBe(true);
    button.blur();
    expect(focusIsNowhere(document)).toBe(true);
  });
});

describe('attachFocusWithin', () => {
  const setup = () => {
    mount('<div id="list"><button id="a">A</button></div><button id="after">After</button>');
    const [list, a, after] = ['list', 'a', 'after'].map((id) =>
      root.querySelector<HTMLElement>(`#${id}`)!,
    ) as [HTMLElement, HTMLElement, HTMLElement];
    return { a, after, within: attachFocusWithin(list) };
  };

  test('held with the focus inside, and as what had it goes, until the render is over', async () => {
    const { a, within } = setup();
    expect(within.held()).toBe(false);
    a.focus();
    expect(within.held()).toBe(true);
    a.remove();
    expect(focusIsNowhere(document)).toBe(true);
    expect(within.held()).toBe(true);
    await Promise.resolve();
    expect(within.held()).toBe(false);
  });

  test('not held once the focus went to another element, or left on its own', async () => {
    const { a, after, within } = setup();
    a.focus();
    after.focus();
    expect(within.held()).toBe(false);
    a.focus();
    a.blur();
    await Promise.resolve();
    a.remove();
    expect(within.held()).toBe(false);
  });

  test('detached, it follows the focus no more', () => {
    const { a, within } = setup();
    within.detach();
    a.focus();
    a.remove();
    expect(within.held()).toBe(false);
  });
});
