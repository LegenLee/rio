<script setup lang="ts">
import {
  attachCarousel,
  createCarousel,
  inDocumentOrder,
  type CarouselDomHandle,
  type CarouselLayoutInfo,
  type CarouselProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/carousel.css';
import {
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue';
import { carouselKey } from './context';

// No defaults here: core fills them in.
const { layout, itemWidth, label } = defineProps<CarouselProps>();
defineSlots<{
  /** The items (`RioCarouselItem`) */
  default?: () => unknown;
}>();

/** The large item's width and where each item snaps, as `attachCarousel` measures them */
const measured = shallowRef<CarouselLayoutInfo>();
const carousel = createCarousel({
  // `satisfies` fails the build if a prop added to CarouselProps is missing here.
  props: () => ({ layout, itemWidth, label }) satisfies Record<keyof CarouselProps, unknown>,
  layout: () => measured.value,
});

/** The items, as they register */
const registered = shallowRef<(() => HTMLElement | null)[]>([]);
/**
 * The items in the page's order, as the last render left them, which an item's place reads. Put
 * in another order, items whose props stay the same don't render again by themselves: this does.
 */
const ordered = shallowRef<(() => HTMLElement | null)[]>([]);
const reorder = () => {
  const next = inDocumentOrder(registered.value, (each) => each());
  const same =
    next.length === ordered.value.length && next.every((each, i) => each === ordered.value[i]);
  if (!same) ordered.value = next;
};
watch(registered, reorder, { flush: 'post' });
provide(carouselKey, {
  snapOf: carousel.snapOf,
  register(element) {
    registered.value = [...registered.value, element];
    return () => (registered.value = registered.value.filter((other) => other !== element));
  },
  indexOf: (element) => (element ? ordered.value.findIndex((each) => each() === element) : -1),
});

const root = useTemplateRef<HTMLElement>('root');
const list = useTemplateRef<HTMLElement>('list');
let handle: CarouselDomHandle | undefined;
onMounted(() => {
  handle = attachCarousel(root.value!, list.value!, {
    layout: carousel.layout,
    preferredItemWidth: carousel.preferredItemWidth,
    onLayoutChange: (next) => (measured.value = next),
  });
});
onUpdated(() => {
  reorder();
  handle?.sync();
});
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="carousel.parts.root()">
    <ul ref="list" v-bind="carousel.parts.list()">
      <slot />
    </ul>
  </div>
</template>
