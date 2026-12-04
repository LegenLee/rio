<script setup lang="ts">
import { attachFab, createFab, type FabDomHandle, type FabProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/fab.css';
import { inject, onBeforeUnmount, onUpdated, ref, useTemplateRef, watch } from 'vue';
import { vRipple } from '../ripple/ripple';
import { toolbarFabKey } from '../toolbar/context';

interface Props extends FabProps {
  /** The element whose scrolling shrinks the FAB, with `shrinkOnScroll`. Defaults to the window. */
  scrollTarget?: HTMLElement | null;
}

// No defaults here: core fills them in.
const { label, size, variant, color, extended, shrinkOnScroll, type, href, scrollTarget } =
  defineProps<Props>();
const emit = defineEmits<{ click: [event: MouseEvent] }>();
const slots = defineSlots<{
  /** The icon. Hidden from assistive technology; `label` names the FAB. */
  default?: () => unknown;
}>();

/** Whether the content has scrolled down, as `attachFab` reports it */
const shrunk = ref(false);
// Beside a floating toolbar, it takes the toolbar's size, variant, and color, unless it sets
// its own.
const paired = inject(toolbarFabKey, null);
// `satisfies` fails the build if a prop added to FabProps is missing here.
const fab = createFab({
  props: () => {
    const toolbar = paired?.fab();
    return {
      label,
      size: size ?? toolbar?.size,
      variant: variant ?? toolbar?.variant,
      color: color ?? toolbar?.color,
      extended,
      shrinkOnScroll,
      type,
      href,
    } satisfies Record<keyof FabProps, unknown>;
  },
  content: () => ({ icon: !!slots.default }),
  onClick: (event) => emit('click', event),
  shrunk: () => shrunk.value,
});

const root = useTemplateRef<HTMLElement>('root');
let handle: FabDomHandle | undefined;
// The root is a new element when it turns into a link or back.
watch(
  root,
  (element) => {
    handle?.detach();
    handle = element
      ? attachFab(element, {
          shrinksOnScroll: fab.shrinksOnScroll,
          target: () => scrollTarget ?? undefined,
          onShrunkChange: (next) => (shrunk.value = next),
        })
      : undefined;
  },
  { flush: 'post' },
);
// `shrinkOnScroll` or the scroll target may have changed.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <component
    :is="fab.isLink() ? 'a' : 'button'"
    ref="root"
    v-ripple
    v-bind="fab.parts.root()"
    @click="fab.handleClick"
  >
    <span v-if="fab.showsIcon()" v-bind="fab.parts.icon()"><slot /></span>
    <span v-bind="fab.parts.label()">
      <span v-bind="fab.parts.text()">{{ label }}</span>
    </span>
  </component>
</template>
