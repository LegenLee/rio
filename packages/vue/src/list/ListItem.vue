<script setup lang="ts">
import {
  attachListItem,
  createListItem,
  isListItemDisabled,
  LIST_ITEM_ICON,
  type AccentColor,
  type ListItemDivider,
  type ListItemProps,
  type ListValue,
  type SwipeMode,
  type SwipeSide,
  mergePartAttrs,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/swipe.css';
import '@rio-m3e/styles/list.css';
import { computed, inject, ref, useAttrs, useId, useTemplateRef } from 'vue';
import Checkbox from '../checkbox/Checkbox.vue';
import RioIcon from '../icon/Icon.vue';
import { vCornerMorph } from '../corner-morph/corner-morph';
import Radio from '../radio/Radio.vue';
import { useRipple } from '../ripple/ripple';
import Switch from '../switch/Switch.vue';
import { listKey } from './context';
import { useRestAttrs, type ActionAttrs } from '../attrs/attrs';
import { useSwipe } from '../swipe/swipe';
import { useAttached } from '../attach/attach';

defineOptions({ inheritAttrs: false });

const {
  value,
  href,
  onClick,
  active,
  disabled,
  color,
  divider,
  swipe,
  // Absent, Vue would make it false; then the list's goes.
  mouseSwipe = undefined,
  handle,
} = defineProps<
  {
    /** Identifies the item in a list with `selection`. */
    value?: ListValue;
    /** Makes the item a link to this address. */
    href?: string;
    /**
     * Marks a link or a button as the one whose content is open, as in a list beside its details:
     * it looks selected, assistive technology hears that it is the current one (`aria-current`),
     * and Tab enters the list at it: `<RioListItem :href="href" :active="isActive">` in a
     * `RouterLink`. Set it only while the list and the details are both in view. In a list with
     * `selection`, and on an item that is neither, it does nothing.
     */
    active?: boolean;
    /** Disabled items stay focusable among the list's items, and nothing they do happens. */
    disabled?: boolean;
    /**
     * The theme color it takes while selected or active, and its control: `'secondary'`,
     * `'tertiary'`, `'error'`, or a static color of the theme. Without it, the spec's, or the
     * list's color.
     */
    color?: AccentColor;
    /**
     * A divider under the item: `'inset'`, or `divider` alone, 16px in from the start and 24px from
     * the end; `'text'` from the text's start, lined up with the text after a leading icon or
     * avatar, to the end; `'text-inset'` from the text's start to 24px from the end; or `'full'`
     * across it
     */
    divider?: boolean | ListItemDivider;
    /**
     * What swiping the item does, with actions behind it: `'reveal'` opens them, and they stay
     * open; `'dismiss'` swipes the item away, past halfway; `'reveal-dismiss'` opens them, and
     * swiped on past them, swipes it away, for the outermost one. Defaults to `'reveal'`. An
     * option doesn't swipe.
     */
    swipe?: SwipeMode;
    /**
     * Whether a mouse's press and drag swipes it too, a trackpad's included, as in a desktop app;
     * on a page, it selects text. Touch, a pen, and a trackpad's sideways scroll always swipe.
     * Without it, the list's `mouse-swipe`.
     */
    mouseSwipe?: boolean;
    /**
     * In a `reorderable` list, a handle at the item's end that picks it up at once: the `handle`
     * slot, or the registered `reorder` icon. Without it, a long press or a mouse's drag picks the
     * item up.
     */
    handle?: boolean;
    /** Listening for clicks makes the item a button. */
    onClick?: (event: MouseEvent) => void;
  } & /* @vue-ignore */ ActionAttrs
>();
/** The side whose actions are open, with `v-model:revealed` */
const revealed = defineModel<SwipeSide | undefined>('revealed');
const emit = defineEmits<{
  /**
   * Swiped away, toward the other side from this one's actions: do what the outermost action
   * there does, and take the item out, or keep it.
   */
  dismiss: [side: SwipeSide];
}>();
const slots = defineSlots<{
  /** The label */
  default?: () => unknown;
  /** Above the label */
  overline?: () => unknown;
  /** Under the label */
  supporting?: () => unknown;
  /**
   * Before the text: an icon, an avatar, an image, or a selection control. In a list with
   * `selection`, it takes neither presses nor the focus, and in place of the list's control, when
   * `controlPosition` is `leading`: bind `selected` to a checkbox's or a switch's `model-value`, or
   * a radio button's `selected`, there, to show the item's state. An `active` item is `selected`
   * too: draw another icon by it, as a filled one, for more than the color to tell it.
   */
  leading?: (props: { selected: boolean; disabled: boolean }) => unknown;
  /**
   * After the text: trailing text, an icon, a selection control, or in an action item, buttons. In
   * a list with `selection`, as `leading`, in place of the list's control by default.
   */
  trailing?: (props: { selected: boolean; disabled: boolean }) => unknown;
  /**
   * Behind the item's start, shown as it swipes toward the end: its actions, as icon buttons,
   * the outermost first, or, when a swipe takes it away (`swipe="dismiss"`), what shows what that
   * does. Not in a list with `selection`.
   */
  'swipe-start'?: () => unknown;
  /** Behind its end, shown as it swipes toward the start, as `swipe-start`: the outermost last */
  'swipe-end'?: () => unknown;
  /**
   * In a `reorderable` list, the handle the item is dragged by, at its end: an icon, which takes
   * no focus, as the keys move the item. Without it, `handle` draws the registered `reorder` icon.
   */
  handle?: () => unknown;
}>();

// `class` and `style` go to the `<li>`; every other attribute and listener goes to the action,
// when the item has one, and to the `<li>` otherwise.
const attrs = useAttrs();
const rest = useRestAttrs();

const list = inject(listKey, undefined);
/** The lines the text takes, as `attachListItem` measures them */
const textLines = ref<number>();
/** Where the text starts, as `attachListItem` measures it for a `'text-inset'` divider */
const textStart = ref<number>();
// The item swipes once it has actions behind it, and isn't an option. Whether a slot is given
// isn't reactive, so each render looks again.
const swiping = useSwipe(() => (item.swipes() ? root.value : null), {
  mode: () => item.swipe(),
  revealed,
  disabled: () => !!root.value && isListItemDisabled(root.value),
  mouse: () => item.mouseSwipe(),
  onDismiss: (side) => emit('dismiss', side),
});
const item = createListItem({
  // `satisfies` fails the build if a prop added to ListItemProps is missing here.
  props: () =>
    ({
      value,
      href,
      action: !!onClick,
      active,
      disabled,
      color,
      divider,
      swipe,
      revealed: revealed.value,
      mouseSwipe,
      handle,
    }) satisfies Record<keyof ListItemProps, unknown>,
  list: () => list,
  key: useId(),
  content: () => ({
    leading: !!slots.leading,
    overline: !!slots.overline,
    supporting: !!slots.supporting,
    trailing: !!slots.trailing,
    swipeStart: !!slots['swipe-start'],
    swipeEnd: !!slots['swipe-end'],
    handle: !!slots.handle,
  }),
  textLines: () => textLines.value,
  textStart: () => textStart.value,
  swipeWidths: () => swiping.widths.value,
  onClick: (event) => onClick?.(event),
});

const slotProps = computed(() => ({ selected: item.selected(), disabled: !!disabled }));
// The list's selection control, where the app's slot leaves room for it, showing the item's state:
// a checkbox's or a switch's value, and a radio button's `selected`, as it is outside a group
const controls = { checkbox: Checkbox, radio: Radio, switch: Switch };
const controlProps = (control: keyof typeof controls) => {
  const { selected, disabled } = slotProps.value;
  return control === 'radio' ? { selected, disabled } : { modelValue: selected, disabled };
};
const leadingControl = computed(() => item.controlIn('leading'));
const trailingControl = computed(() => item.controlIn('trailing'));

const root = useTemplateRef<HTMLElement>('root');
const action = useTemplateRef<HTMLElement>('action');
// Presses ripple across the whole item: on the option itself, or from the action.
const pressed = computed(() =>
  item.kind() === 'option' ? root.value : item.acts() ? action.value : null,
);
useRipple(pressed, root);

useAttached(
  root,
  (element) =>
    attachListItem(element, {
      onTextLinesChange: (next) => (textLines.value = next),
      measuresTextStart: item.measuresTextStart,
      onTextStartChange: (next) => (textStart.value = next),
    }),
  { afterRender: (dom) => dom.sync() },
);
</script>

<template>
  <li
    ref="root"
    v-corner-morph
    v-bind="{ ...item.parts.root(), ...(item.acts() ? {} : rest) }"
    :class="attrs.class"
    :style="attrs.style"
    @click="item.kind() === 'option' ? item.handleClick($event) : undefined"
  >
    <div v-if="item.showsSwipeStart()" v-bind="item.parts.swipeStart()">
      <slot name="swipe-start" />
    </div>
    <component
      :is="item.kind() === 'link' ? 'a' : 'button'"
      v-if="item.acts()"
      ref="action"
      v-bind="mergePartAttrs(rest, item.parts.action())"
      @click="item.handleClick"
    >
      <span v-if="item.showsLeading()" v-bind="item.parts.leading()">
        <slot name="leading" v-bind="slotProps" />
      </span>
      <span v-bind="item.parts.text()">
        <span v-if="item.showsOverline()" v-bind="item.parts.overline()"
          ><slot name="overline"
        /></span>
        <span v-bind="item.parts.label()"><slot /></span>
        <span v-if="item.showsSupporting()" v-bind="item.parts.supporting()">
          <slot name="supporting" />
        </span>
      </span>
    </component>
    <template v-else>
      <span v-if="item.showsLeading()" v-bind="item.parts.leading()">
        <slot name="leading" v-bind="slotProps">
          <component
            :is="controls[leadingControl]"
            v-if="leadingControl"
            v-bind="controlProps(leadingControl)"
          />
        </slot>
      </span>
      <span v-bind="item.parts.text()">
        <span v-if="item.showsOverline()" v-bind="item.parts.overline()"
          ><slot name="overline"
        /></span>
        <span v-bind="item.parts.label()"><slot /></span>
        <span v-if="item.showsSupporting()" v-bind="item.parts.supporting()">
          <slot name="supporting" />
        </span>
      </span>
    </template>
    <span v-if="item.showsTrailing()" v-bind="item.parts.trailing()">
      <slot name="trailing" v-bind="slotProps">
        <component
          :is="controls[trailingControl]"
          v-if="trailingControl"
          v-bind="controlProps(trailingControl)"
        />
      </slot>
    </span>
    <span v-if="item.showsHandle()" v-bind="item.parts.handle()">
      <slot name="handle"><RioIcon :alias="LIST_ITEM_ICON.handle" /></slot>
    </span>
    <span v-if="item.swipes()" v-bind="item.parts.surface()" />
    <div v-if="item.showsSwipeEnd()" v-bind="item.parts.swipeEnd()">
      <slot name="swipe-end" />
    </div>
  </li>
</template>
