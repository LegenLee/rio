<script setup lang="ts">
import {
  attachTabPanels,
  createTabPanels,
  inDocumentOrder,
  type TabPanelsDomHandle,
  type TabPanelsProps,
  type TabValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/tabs.css';
import {
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue';
import { tabGroupKey, tabGroupSwipeKey, tabPanelsKey } from './context';

// Absent, Vue would make it false; core's default is true.
const { swipeable = undefined } = defineProps<TabPanelsProps>();
defineSlots<{
  /** The panels (`RioTabPanel`), side by side in the order of their tabs */
  default?: () => unknown;
}>();

const group = inject(tabGroupKey, undefined);
const swipe = inject(tabGroupSwipeKey, undefined);

interface Registered {
  value: () => TabValue;
  element: () => HTMLElement | null;
}
/** The panels, as they register */
const registered = shallowRef<Registered[]>([]);
/** The panels' values, in the page's order */
const values = () =>
  inDocumentOrder(registered.value, (panel) => panel.element()).map((panel) => panel.value());
provide(tabPanelsKey, {
  register(value, element) {
    const panel = { value, element };
    registered.value = [...registered.value, panel];
    return () => (registered.value = registered.value.filter((other) => other !== panel));
  },
});

/** The selected panel's height, as `attachTabPanels` measures it */
const height = ref<number>();
const panels = createTabPanels({
  // `satisfies` fails the build if a prop added to TabPanelsProps is missing here.
  props: () => ({ swipeable }) satisfies Record<keyof TabPanelsProps, unknown>,
  height: () => height.value,
});

const root = useTemplateRef<HTMLElement>('root');
let handle: TabPanelsDomHandle | undefined;
onMounted(() => {
  handle = attachTabPanels(root.value!, {
    selected: () => {
      const selected = group?.selected();
      return selected === undefined ? -1 : values().indexOf(selected);
    },
    onSelect: (index) => {
      const value = values()[index];
      if (value !== undefined) group?.choose(value);
    },
    onInViewChange: (index) => swipe?.setInView(index === undefined ? undefined : values()[index]),
    onPositionChange: (position) => {
      const all = values();
      if (position === undefined || !all.length) {
        swipe?.follow?.(undefined);
        return;
      }
      const at = Math.min(Math.floor(position), all.length - 1);
      const to = Math.min(at + 1, all.length - 1);
      swipe?.follow?.({ from: all[at]!, to: all[to]!, fraction: position - at });
    },
    onHeightChange: (next) => (height.value = next),
  });
});
// After the panels have rendered the selection, or as they come and go
watch([() => group?.selected(), registered], () => handle?.sync(), { flush: 'post' });
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="panels.parts.root()"><slot /></div>
</template>
