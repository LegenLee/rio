<script setup lang="ts">
import {
  attachCard,
  attachSwipe,
  createCard,
  type CardDomHandle,
  type CardProps,
  type SwipeHandle,
  type SwipeSide,
  type SwipeWidths,
  mergePartAttrs,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/swipe.css';
import '@rio-m3e/styles/card.css';
import {
  computed,
  onBeforeUnmount,
  onUpdated,
  shallowRef,
  useAttrs,
  useTemplateRef,
  watch,
} from 'vue';
import { vRipple } from '../ripple/ripple';
import type { ActionAttrs } from '../attrs/attrs';

defineOptions({ inheritAttrs: false });

interface Props extends Omit<CardProps, 'revealed'> {
  /**
   * A press on the card. With it, and without `href`, the card is a button: then it holds no
   * buttons or links of its own.
   */
  onClick?: (event: MouseEvent) => void;
}

// No defaults here: core fills them in.
const { variant, href, disabled, swipe, onClick } = defineProps<
  Props & /* @vue-ignore */ ActionAttrs
>();
/** The side whose actions are open, with `v-model:revealed` */
const revealed = defineModel<SwipeSide | undefined>('revealed');
const emit = defineEmits<{
  /** Swiped away, toward the other side from this one's actions: take the card out, or keep it. */
  dismiss: [side: SwipeSide];
}>();
const slots = defineSlots<{
  /** The content: the card's blocks (`RioCardMedia`, `RioCardHeader`, ...), or anything else */
  default?: () => unknown;
  /**
   * Behind the card's start, shown as it swipes toward the end: an action, as an icon button, or,
   * when a swipe takes it away (`swipe="dismiss"`), what shows what that does, as an icon
   */
  'swipe-start'?: () => unknown;
  /** Behind its end, shown as it swipes toward the start, as `swipe-start` */
  'swipe-end'?: () => unknown;
}>();

/** The width of the actions behind each side, as `attachSwipe` measures them */
const swipeWidths = shallowRef<SwipeWidths>();
const card = createCard({
  // `satisfies` fails the build if a prop added to CardProps is missing here.
  props: () =>
    ({ variant, href, disabled, swipe, revealed: revealed.value }) satisfies Record<
      keyof CardProps,
      unknown
    >,
  listeners: () => ({ action: !!onClick }),
  content: () => ({ swipeStart: !!slots['swipe-start'], swipeEnd: !!slots['swipe-end'] }),
  swipeWidths: () => swipeWidths.value,
  onClick: (event) => onClick?.(event),
});

// With actions behind it, `class` and `style` go to the element around the card, which the layout
// places, and every other attribute and listener to the card.
const attrs = useAttrs();
const rest = computed(() => {
  const { class: _class, style: _style, ...others } = attrs;
  return others;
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

const swipeRoot = useTemplateRef<HTMLElement>('swipeRoot');
let swipeHandle: SwipeHandle | undefined;
watch(
  swipeRoot,
  (element) => {
    swipeHandle?.detach();
    swipeHandle = element
      ? attachSwipe(element, {
          mode: card.swipe,
          revealed: () => revealed.value,
          onRevealedChange: (side) => (revealed.value = side),
          onWidthsChange: (widths) => (swipeWidths.value = widths),
          onDismiss: (side) => emit('dismiss', side),
          disabled: () => !!disabled,
        })
      : undefined;
  },
  { flush: 'post' },
);
onUpdated(() => swipeHandle?.sync());
onBeforeUnmount(() => {
  handle?.detach();
  swipeHandle?.detach();
});
</script>

<template>
  <div
    v-if="card.swipes()"
    ref="swipeRoot"
    v-bind="card.parts.swipe()"
    :class="attrs.class"
    :style="attrs.style"
  >
    <div v-if="card.showsSwipeStart()" v-bind="card.parts.swipeStart()">
      <slot name="swipe-start" />
    </div>
    <component
      :is="card.tag()"
      ref="root"
      v-ripple="card.acts()"
      v-bind="mergePartAttrs(rest, card.parts.root())"
      @click="card.handleClick"
    >
      <slot />
    </component>
    <div v-if="card.showsSwipeEnd()" v-bind="card.parts.swipeEnd()">
      <slot name="swipe-end" />
    </div>
  </div>
  <component
    :is="card.tag()"
    v-else
    ref="root"
    v-ripple="card.acts()"
    v-bind="{ ...card.parts.root(), ...rest }"
    :class="attrs.class"
    :style="attrs.style"
    @click="card.handleClick"
  >
    <slot />
  </component>
</template>
