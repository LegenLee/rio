import { createThemeVariables } from '@rio-m3e/tokens';
import { expect, onTestFinished, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, type VNode } from 'vue';
import Button from '../button/Button.vue';
import FilterChip from '../chip/FilterChip.vue';
import InputChip from '../chip/InputChip.vue';
import IconButton from '../icon-button/IconButton.vue';
import List from '../list/List.vue';
import ListItem from '../list/ListItem.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const svg = () => h('svg', { viewBox: '0 0 24 24' });

type Attrs = Record<string, unknown>;

/** The components whose corners spring as they are pressed, each with the app's attributes */
const COMPONENTS: Record<string, (attrs: Attrs) => VNode> = {
  button: (attrs) => h(Button, attrs, () => 'Save'),
  'icon button': (attrs) => h(IconButton, { label: 'Edit', ...attrs }, svg),
  'filter chip': (attrs) => h(FilterChip, attrs, () => 'Unread'),
  'input chip': (attrs) => h(InputChip, { toggle: true, ...attrs }, () => 'Ada'),
  'list item': (attrs) =>
    h(List, { variant: 'segmented' }, () => [
      h(ListItem, { onClick: () => {}, ...attrs }, () => 'One'),
      h(ListItem, { onClick: () => {} }, () => 'Two'),
    ]),
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Presses the buttons and lets them go; gives each element's corners, as every frame has them */
const cornersThroughPress = async (buttons: HTMLElement[], elements: HTMLElement[]) => {
  const seen = elements.map(() => new Set<string>());
  let frame = requestAnimationFrame(function record() {
    elements.forEach((element, i) => seen[i]!.add(getComputedStyle(element).borderRadius));
    frame = requestAnimationFrame(record);
  });
  const pointer = (type: string) => {
    for (const button of buttons) {
      button.dispatchEvent(
        new PointerEvent(type, { bubbles: true, isPrimary: true, buttons: 1, pointerId: 1 }),
      );
    }
  };
  // Long enough for the springs to reach the pressed corners, then to come back to rest
  pointer('pointerdown');
  await wait(300);
  pointer('pointerup');
  await wait(700);
  cancelAnimationFrame(frame);
  return seen.map((corners) => [...corners]);
};

/** The corners of every component through a press, with the app's attributes on each */
const pressAll = async (attrs: Attrs) => {
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          { style: theme },
          Object.values(COMPONENTS).map((component) => component({ 'data-subject': '', ...attrs })),
        ),
    ),
  );
  // An input chip and a list item pass the attribute on to the button inside them.
  const buttons = [...screen.container.querySelectorAll<HTMLElement>('[data-subject]')];
  const elements = buttons.map((button) => button.closest<HTMLElement>('[data-corner-morph]')!);
  return cornersThroughPress(buttons, elements);
};

const names = Object.keys(COMPONENTS);
const LOGICAL = ['start-start', 'start-end', 'end-start', 'end-end']
  .map((corner) => `border-${corner}-radius: 3px;`)
  .join(' ');

test('without corners of the app’s, each component’s corners move through a press', async () => {
  const corners = await pressAll({});
  expect(corners).toHaveLength(names.length);
  corners.forEach((seen, i) => expect(seen.length, names[i]).toBeGreaterThan(3));
});

test.each([
  ['inline', { style: 'border-radius: 3px;' }, ''],
  ['inline, as logical corners', { style: LOGICAL }, ''],
  ['in its stylesheet', { class: 'app' }, '.app { border-radius: 3px; }'],
  ['in its stylesheet, by element', {}, ':is(button, span, li) { border-radius: 3px; }'],
])('the app’s corners, %s, stay through a press and after it', async (_, attrs, css) => {
  const style = document.head.appendChild(document.createElement('style'));
  style.textContent = css;
  onTestFinished(() => style.remove());
  const corners = await pressAll(attrs);
  expect(Object.fromEntries(corners.map((seen, i) => [names[i], seen]))).toEqual(
    Object.fromEntries(names.map((name) => [name, ['3px']])),
  );
});

test('a button in a pressed list item keeps its own corners', async () => {
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: theme }, [
          h(List, null, () =>
            h(
              ListItem,
              { onClick: () => {} },
              { default: () => 'One', trailing: () => h(IconButton, { label: 'More' }, svg) },
            ),
          ),
        ]),
    ),
  );
  const item = screen.container.querySelector<HTMLElement>('.rio-list-item')!;
  const inner = item.querySelector<HTMLElement>('.rio-button')!;
  const action = item.querySelector<HTMLElement>('.rio-list-item__action')!;
  const [moving, still] = await cornersThroughPress([action], [item, inner]);
  expect(moving!.length).toBeGreaterThan(3);
  expect(still).toEqual([getComputedStyle(inner).borderRadius]);
});
