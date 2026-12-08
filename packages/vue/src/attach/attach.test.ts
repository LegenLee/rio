import { expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, ref, useTemplateRef } from 'vue';
import { useAttached } from './attach';

test('attached once rendered, again on a swapped element, synced after renders, then detached', async () => {
  const log: string[] = [];
  const which = ref<'a' | 'b' | 'none'>('a');
  const count = ref(0);
  let handle: (() => { name: string } | undefined) | undefined;
  const Host = defineComponent(() => {
    const root = useTemplateRef<HTMLElement>('root');
    handle = useAttached(
      root,
      (element) => {
        log.push(`attach ${element.id}`);
        return { name: element.id, detach: () => log.push(`detach ${element.id}`) };
      },
      { afterRender: (dom) => log.push(`render ${dom.name}`), onDetach: () => log.push('gone') },
    );
    return () =>
      which.value === 'none'
        ? h('span', count.value)
        : h('div', { ref: 'root', id: which.value, key: which.value }, count.value);
  });
  const screen = await render(Host);
  expect(log).toEqual(['attach a']);
  expect(handle!()?.name).toBe('a');
  count.value++;
  await nextTick();
  expect(log.at(-1)).toBe('render a');
  which.value = 'b';
  await nextTick();
  expect(log.slice(-3)).toEqual(['detach a', 'gone', 'attach b']);
  which.value = 'none';
  await nextTick();
  expect(log.slice(-2)).toEqual(['detach b', 'gone']);
  expect(handle!()).toBeUndefined();
  which.value = 'a';
  await nextTick();
  screen.unmount();
  expect(log.slice(-3)).toEqual(['attach a', 'detach a', 'gone']);
});
