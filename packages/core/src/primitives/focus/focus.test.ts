import { afterEach, describe, expect, test } from 'vitest';
import { FOCUSABLE_SELECTOR } from '../../utils/focus';
import { focusIsNowhere, hasBox, isRadio, isVisible, tabbablesIn } from './focus';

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
