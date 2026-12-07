<script setup lang="ts">
import {
  attachBottomSheet,
  bottomSheetDefaults,
  createBottomSheet,
  type BottomSheetDetent,
  type BottomSheetDomHandle,
  type BottomSheetLayout,
  type BottomSheetProps,
  type SheetMessages,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/sheet.css';
import { onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';

interface Props extends Omit<BottomSheetProps, 'open'> {
  /** A language tag, for the drag handle's name. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the sheet's own words: its name, and the drag handle's. */
  messages?: Partial<SheetMessages>;
}

// No defaults here: core fills them in. `dragHandle` stays undefined when absent, which means
// shown, where Vue would make an absent boolean false.
const { label, dragHandle = undefined, locale, messages } = defineProps<Props>();
/** Whether the sheet is shown, with `v-model:open`. */
const open = defineModel<boolean>('open', { default: bottomSheetDefaults.open });
defineSlots<{
  /** The content: a list of actions, or anything else */
  default?: () => unknown;
}>();

const text = useMessages(
  'sheet',
  useLocale(() => locale),
  () => messages,
);

/** The height it is at, as `attachBottomSheet` and the drag handle set it */
const detent = ref<BottomSheetDetent>('expanded');
/** What `attachBottomSheet` measured */
const layout = shallowRef<BottomSheetLayout>();
/** Whether the content is scrolled from its top */
const scrolled = ref(false);
const sheet = createBottomSheet({
  // `satisfies` fails the build if a prop added to BottomSheetProps is missing here.
  props: () =>
    ({ open: open.value, label, dragHandle }) satisfies Record<keyof BottomSheetProps, unknown>,
  messages: () => text.value,
  detent: () => detent.value,
  layout: () => layout.value,
  scrolled: () => scrolled.value,
  onDetentChange: (next) => (detent.value = next),
  onOpenChange: (next) => (open.value = next),
});

// The content renders from opening until the closing motion ends.
const rendered = ref(open.value);
watch(open, (next) => {
  if (next) rendered.value = true;
});

const root = useTemplateRef<HTMLDialogElement>('root');
let handle: BottomSheetDomHandle | undefined;
onMounted(() => {
  handle = attachBottomSheet(root.value!, {
    onOpenChange: (next) => (open.value = next),
    onDetentChange: (next) => (detent.value = next),
    onLayoutChange: (next) => (layout.value = next),
    onScrolledChange: (next) => (scrolled.value = next),
    onClosed: () => {
      if (!open.value) rendered.value = false;
    },
    detent: sheet.detent,
    dragHandle: sheet.showsHandle,
  });
  handle.sync(open.value);
});
// After the render, so the content is there when the sheet opens.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
// The content may have changed, and with it the sheet's height.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <dialog ref="root" v-bind="sheet.parts.root()" v-on="keepPresses">
    <template v-if="rendered">
      <div v-if="sheet.showsHandle()" v-bind="sheet.parts.header()">
        <button v-bind="sheet.parts.handle()" @click="sheet.handleHandleClick" />
      </div>
      <div v-bind="sheet.parts.content()"><slot /></div>
    </template>
  </dialog>
</template>
