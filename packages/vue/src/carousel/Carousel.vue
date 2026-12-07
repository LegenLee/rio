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
import { onBeforeUnmount, onMounted, onUpdated, provide, shallowRef, useTemplateRef } from 'vue';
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
provide(carouselKey, {
  snapOf: carousel.snapOf,
  register(element) {
    registered.value = [...registered.value, element];
    return () => (registered.value = registered.value.filter((other) => other !== element));
  },
  indexOf: (element) =>
    element
      ? inDocumentOrder(registered.value, (each) => each()).findIndex((each) => each() === element)
      : -1,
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
onUpdated(() => handle?.sync());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="carousel.parts.root()">
    <ul ref="list" v-bind="carousel.parts.list()">
      <slot />
    </ul>
  </div>
</template>
