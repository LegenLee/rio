<script setup lang="ts">
import {
  attachNavigationBar,
  createNavigationBar,
  type NavigationBarDomHandle,
  type NavigationBarMessages,
  type NavigationBarProps,
  type NavigationBarValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/navigation-bar.css';
import { onBeforeUnmount, onMounted, onUpdated, provide, useTemplateRef } from 'vue';
import { useLocale, useMessages } from '../locale/locale';
import { navigationBarKey } from './context';

// `v-model` binds `modelValue`; core calls the same thing `active`.
interface Props extends Omit<NavigationBarProps, 'active'> {
  /** The value of the active destination's item, with `v-model`. */
  modelValue?: NavigationBarValue;
  /** A language tag, for badges' counts. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces what a small badge says. */
  messages?: Partial<NavigationBarMessages>;
  /** The element whose scrolling hides the bar, with `hideOnScroll`. Defaults to the window. */
  scrollTarget?: HTMLElement | null;
}

// No defaults here: core fills them in.
const { layout, label, color, hideOnScroll, scrollTarget, modelValue, locale, messages } =
  defineProps<Props>();
const emit = defineEmits<{ 'update:modelValue': [value: NavigationBarValue] }>();
defineSlots<{
  /** The destinations (`RioNavigationBarItem`) */
  default?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
const text = useMessages('navigationBar', resolvedLocale, () => messages);
const bar = createNavigationBar({
  // `satisfies` fails the build if a prop added to NavigationBarProps is missing here.
  props: () =>
    ({
      active: modelValue,
      layout,
      label,
      color,
      hideOnScroll,
    }) satisfies Record<keyof NavigationBarProps, unknown>,
  onChange: (value) => emit('update:modelValue', value),
});

provide(navigationBarKey, {
  isActive: bar.isActive,
  choose: bar.choose,
  locale: resolvedLocale,
  messages: text,
});

const root = useTemplateRef<HTMLElement>('root');
let handle: NavigationBarDomHandle | undefined;
onMounted(() => {
  handle = attachNavigationBar(root.value!, {
    hidesOnScroll: bar.hidesOnScroll,
    target: () => scrollTarget ?? undefined,
  });
});
// `hideOnScroll` or the scroll target may have changed, or a new `color` written over the root's
// style, the offset with it.
onUpdated(() => handle?.update());
onBeforeUnmount(() => {
  handle?.detach();
  handle = undefined;
});
</script>

<template>
  <nav ref="root" v-bind="bar.parts.root()">
    <ul v-bind="bar.parts.items()">
      <slot />
    </ul>
  </nav>
</template>
