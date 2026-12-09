import { afterEach, describe, expect, test } from 'vitest';
import { createBottomBarHide, createStickyMove, inFlowUpTo, stickyIn } from './bar-placement';

const body = document.body;

let added: Element[] = [];

/** An element styled `style` at the end of `parent`, the body unless given */
const add = (style: string, parent: HTMLElement = body) => {
  const element = parent.appendChild(document.createElement('div'));
  element.setAttribute('style', style);
  added.push(element);
  return element;
};

/** A 300px box whose 3000px of content scrolls, and a bar styled `style` at its end */
const scroller = (style: string) => {
  const box = add('block-size: 300px; overflow: auto;');
  add('block-size: 3000px;', box);
  const bar = add(style, box);
  const top = () => bar.getBoundingClientRect().top - box.getBoundingClientRect().top;
  return { box, bar, top };
};

afterEach(() => {
  for (const element of added) element.remove();
  added = [];
});

describe('inFlowUpTo', () => {
  test('up to what holds the target, or the document: neither it nor around it fixed or absolute', () => {
    const column = add('display: flex; flex-direction: column;');
    const target = add('overflow: auto;', column);
    const bar = add('', column);
    expect(inFlowUpTo(bar, target)).toBe(true);
    expect(inFlowUpTo(bar, undefined)).toBe(true);
    // What holds the target too doesn't count.
    column.style.position = 'fixed';
    expect(inFlowUpTo(bar, target)).toBe(true);
    expect(inFlowUpTo(bar, undefined)).toBe(false);
  });

  test('not in a fixed or absolute element of the app’s, as a fixed footer', () => {
    const target = add('overflow: auto;');
    for (const position of ['fixed', 'absolute']) {
      const footer = add(`position: ${position}; bottom: 0;`);
      expect(inFlowUpTo(add('', footer), target)).toBe(false);
    }
  });
});

describe('stickyIn', () => {
  test('sticky with a bottom inset, in the target or the document', () => {
    const { box, bar } = scroller('position: sticky; bottom: 0; block-size: 64px;');
    expect(stickyIn(bar, box)).toBe(true);
    expect(stickyIn(bar, undefined)).toBe(true);
  });

  test('not outside the target, without a bottom inset, or in the flow', () => {
    const box = add('');
    const other = add('');
    expect(stickyIn(add('position: sticky; bottom: 0;', box), other)).toBe(false);
    expect(stickyIn(add('position: sticky; top: 0;', box), box)).toBe(false);
    expect(stickyIn(add('bottom: 0;', box), box)).toBe(false);
  });
});

describe('createStickyMove', () => {
  test('down through the inset on its style, from the one it had, and back', () => {
    const { box, bar, top } = scroller('position: sticky; block-size: 64px;');
    // The app's inset, from a style sheet
    const sheet = body.appendChild(document.createElement('style'));
    added.push(sheet);
    sheet.textContent = '.bar { bottom: 8px; }';
    bar.className = 'bar';
    const stickyMove = createStickyMove(bar);
    expect(top()).toBe(300 - 64 - 8);
    expect(stickyMove.inset()).toBe(8);
    stickyMove.move(20);
    expect(top()).toBe(300 - 64 + 12);
    expect(stickyMove.inset()).toBe(8);
    // 64px down from where it was
    stickyMove.move(64);
    expect(top()).toBe(300 - 8);
    // The content can scroll no further than before.
    expect(box.scrollHeight).toBe(3064);
    stickyMove.move(0);
    expect(bar.style.bottom).toBe('');
    expect(top()).toBe(300 - 64 - 8);
  });

  test('from an inset the app writes on its style as it moves, which stays', () => {
    const { bar, top } = scroller('position: sticky; bottom: 0px; block-size: 64px;');
    const stickyMove = createStickyMove(bar);
    stickyMove.move(20);
    // The app's render writes its style again.
    bar.style.bottom = '24px';
    expect(stickyMove.inset()).toBe(24);
    stickyMove.move(20);
    expect(top()).toBe(300 - 64 - 24 + 20);
    stickyMove.move(0);
    expect(bar.style.bottom).toBe('24px');
    // Its inset taken off as it moves: none put back
    stickyMove.move(20);
    bar.style.removeProperty('bottom');
    stickyMove.move(0);
    expect(bar.style.bottom).toBe('');
  });

  test('an inset below the bottom counts as none', () => {
    const { bar } = scroller('position: sticky; bottom: -8px; block-size: 64px;');
    expect(createStickyMove(bar).inset()).toBe(0);
  });
});

describe('createBottomBarHide', () => {
  const property = '--offset';

  test('in the flow: through its margin, its room given', () => {
    const { box, bar } = scroller('block-size: 64px;');
    const hide = createBottomBarHide(bar, { target: () => box, property });
    expect(hide.range()).toBe(64);
    expect(hide.givesRoom()).toBe(true);
    hide.apply(20);
    expect(bar.style.getPropertyValue(property)).toBe('20px');
    expect(bar.style.bottom).toBe('');
    hide.apply(0);
    expect(bar.style.getPropertyValue(property)).toBe('');
  });

  test('sticky at the bottom: through its inset, as far again, its room kept', () => {
    const { box, bar, top } = scroller('position: sticky; bottom: 16px; block-size: 64px;');
    const hide = createBottomBarHide(bar, { target: () => box, property });
    expect(hide.range()).toBe(64 + 16);
    expect(hide.givesRoom()).toBe(false);
    hide.apply(hide.range());
    expect(top()).toBe(300);
    expect(bar.style.getPropertyValue(property)).toBe('');
    hide.apply(0);
    expect(bar.style.bottom).toBe('16px');
  });

  test('no longer sticky as it moves: its inset put back, through its margin', () => {
    const { box, bar } = scroller('position: sticky; bottom: 0px; block-size: 64px;');
    const hide = createBottomBarHide(bar, { target: () => box, property });
    hide.apply(20);
    bar.style.position = 'static';
    hide.apply(30);
    expect(bar.style.bottom).toBe('0px');
    expect(bar.style.getPropertyValue(property)).toBe('30px');
  });
});
