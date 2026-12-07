<script setup lang="ts">
import {
  attachCarouselItem,
  createCarouselItem,
  mergePartAttrs,
  type CarouselItemDomHandle,
  type CarouselItemProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/ripple.css';
import '@rio-m3e/styles/carousel.css';
import { computed, inject, onBeforeUnmount, onMounted, useAttrs, useTemplateRef, watch } from 'vue';
import { useRipple } from '../ripple/ripple';
import { carouselKey } from './context';
import type { ActionAttrs } from '../attrs/attrs';

defineOptions({ inheritAttrs: false });

const props = defineProps<
  CarouselItemProps & {
    /** A press on the item. With it, and without `href`, the item is a button. */
    onClick?: (event: MouseEvent) => void;
  } & /* @vue-ignore */ ActionAttrs
>();
defineSlots<{
  /** The content: an image, which fills the item, and a short label */
  default?: () => unknown;
}>();

// `class` and `style` go to the `<li>`; every other attribute and listener to the item's link,
// button, or the element that takes the focus.
const attrs = useAttrs();
const rest = computed(() => {
  const { class: _class, style: _style, ...others } = attrs;
  return others;
});

const carousel = inject(carouselKey, undefined);
const root = useTemplateRef<HTMLElement>('root');
const item = createCarouselItem({
  // `satisfies` fails the build if a prop added to CarouselItemProps is missing here.
  props: () =>
    ({ href: props.href, disabled: props.disabled }) satisfies Record<
      keyof CarouselItemProps,
      unknown
    >,
  listeners: () => ({ action: !!props.onClick }),
  carousel: () => carousel,
  index: () => carousel?.indexOf(root.value) ?? -1,
  onClick: (event) => props.onClick?.(event),
});

let unregister: (() => void) | undefined;
onMounted(() => {
  unregister = carousel?.register(() => root.value);
});
onBeforeUnmount(() => unregister?.());

const action = useTemplateRef<HTMLElement>('action');
const surface = useTemplateRef<HTMLElement>('surface');
// Presses ripple over the item's content, as its mask shows it.
useRipple(
  computed(() => (item.acts() ? action.value : null)),
  surface,
);
let handle: CarouselItemDomHandle | undefined;
// The action is a new element as the item turns into a link or back.
watch(
  action,
  (element) => {
    handle?.detach();
    handle = element ? attachCarouselItem(element) : undefined;
  },
  { flush: 'post' },
);
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <li ref="root" v-bind="item.parts.root()" :class="attrs.class" :style="attrs.style">
    <component
      :is="item.tag()"
      ref="action"
      v-bind="mergePartAttrs(rest, item.parts.action())"
      @click="item.handleClick"
    >
      <span ref="surface" v-bind="item.parts.surface()"><slot /></span>
    </component>
  </li>
</template>
