<script setup lang="ts">
import { attachCard, createCard, type CardDomHandle, type CardProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/card.css';
import { onBeforeUnmount, useTemplateRef, watch } from 'vue';
import { vRipple } from '../ripple/ripple';
import type { ActionAttrs } from '../attrs/attrs';

interface Props extends CardProps {
  /**
   * A press on the card. With it, and without `href`, the card is a button: then it holds no
   * buttons or links of its own.
   */
  onClick?: (event: MouseEvent) => void;
}

// No defaults here: core fills them in.
const { variant, href, disabled, onClick } = defineProps<Props & /* @vue-ignore */ ActionAttrs>();
defineSlots<{
  /** The content: the card's blocks (`RioCardMedia`, `RioCardHeader`, ...), or anything else */
  default?: () => unknown;
}>();

const card = createCard({
  // `satisfies` fails the build if a prop added to CardProps is missing here.
  props: () => ({ variant, href, disabled }) satisfies Record<keyof CardProps, unknown>,
  listeners: () => ({ action: !!onClick }),
  onClick: (event) => onClick?.(event),
});

const root = useTemplateRef<HTMLElement>('root');
let handle: CardDomHandle | undefined;
// The card is a new element as it turns into a link or back.
watch(
  root,
  (element) => {
    handle?.detach();
    handle = element ? attachCard(element) : undefined;
  },
  { flush: 'post' },
);
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <component
    :is="card.tag()"
    ref="root"
    v-ripple="card.acts()"
    v-bind="card.parts.root()"
    @click="card.handleClick"
  >
    <slot />
  </component>
</template>
