<script setup lang="ts">
// A filter chip, as `RioFilterChip` and `RioBaselineFilterChip` render it, in the style `baseline`
// picks. Not exported.
import {
  CHIP_ICON,
  chipDefaults,
  createFilterChip,
  mergePartAttrs,
  type FilterChipProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/ripple.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/chip.css';
import { useAttrs, useId, useTemplateRef } from 'vue';
import { vCornerMorph } from '../corner-morph/corner-morph';
import { useLocale, useMessages } from '../locale/locale';
import { useRipple } from '../ripple/ripple';
import { useChipSetItem } from './context';
import type { FilterChipAppProps, FilterChipEmits, FilterChipSlots } from './props';
import RioIcon from '../icon/Icon.vue';
import { useIconOfAlias } from '../icon/icons';
import { useRestAttrs, type ActionAttrs } from '../attrs/attrs';

// `class` and `style` dress the whole chip; every other attribute and listener belongs to the
// chip's toggle: the chip, or a `removable` chip's action.
defineOptions({ inheritAttrs: false });

const {
  baseline,
  elevated,
  value,
  menu,
  removable,
  color,
  density,
  disabled,
  softDisabled,
  locale,
  messages,
} = defineProps<
  FilterChipAppProps & {
    /** The baseline style, as `RioBaselineFilterChip` has it, rather than the expressive one */
    baseline: boolean;
  } & /* @vue-ignore */ ActionAttrs
>();
// The chips around it keep the models when the app doesn't bind them; here they are always bound.
const selected = defineModel<boolean>({ default: chipDefaults.selected });
const open = defineModel<boolean>('open', { default: chipDefaults.open });
const emit = defineEmits<FilterChipEmits>();
const slots = defineSlots<FilterChipSlots>();

const attrs = useAttrs();
const rest = useRestAttrs();
const text = useMessages(
  'chip',
  useLocale(() => locale),
  () => messages,
);
const id = useId();

const item = useChipSetItem();
// The app's registered icons, where its slots give none
const checkIcon = useIconOfAlias(CHIP_ICON.selected);
const dropdownIcon = useIconOfAlias(CHIP_ICON.dropdown);
const chip = createFilterChip({
  // `satisfies` fails the build if a prop added to FilterChipProps is missing here.
  props: () =>
    ({
      selected: selected.value,
      elevated,
      value,
      menu,
      open: open.value,
      removable,
      color,
      density,
      disabled,
      softDisabled,
    }) satisfies Record<keyof FilterChipProps, unknown>,
  content: () => ({
    icon: !!slots.icon,
    selectedIcon: !!slots['selected-icon'] || !!checkIcon.value,
    dropdownIcon: !!slots['dropdown-icon'] || !!dropdownIcon.value,
  }),
  set: item.set,
  key: item.key,
  onClick: (event) => emit('click', event),
  onChange: (next) => (selected.value = next),
  onOpenChange: (next) => (open.value = next),
  messages: () => text.value,
  id,
  onRemove: () => emit('remove'),
  baseline,
});

// Only an expressive chip's corners spring; a baseline chip's keep their radius.
const vExpressiveCornerMorph = baseline ? {} : vCornerMorph;

// Presses ripple from the toggle: the chip, or a `removable` chip's action.
useRipple(useTemplateRef<HTMLElement>('toggle'), useTemplateRef<HTMLElement>('state'));
</script>

<template>
  <span
    v-if="chip.removable()"
    v-expressive-corner-morph
    v-bind="chip.parts.root()"
    :class="attrs.class"
    :style="attrs.style"
    @keydown="chip.handleKeydown"
  >
    <span ref="state" v-bind="chip.parts.state()" />
    <button
      ref="toggle"
      v-bind="mergePartAttrs(rest, chip.parts.action())"
      @click="chip.handleClick"
    >
      <span v-bind="chip.parts.touch()" />
      <span v-if="chip.showsIcon()" v-bind="chip.parts.icon()">
        <slot v-if="chip.showsSelectedIcon()" name="selected-icon"
          ><RioIcon :alias="CHIP_ICON.selected"
        /></slot>
        <slot v-else name="icon" />
      </span>
      <span v-bind="chip.parts.label()"><slot /></span>
    </button>
    <button v-bind="chip.parts.remove()" @click="chip.handleRemoveClick">
      <span v-bind="chip.parts.removeTouch()" />
      <span v-bind="chip.parts.removeIcon()"
        ><slot name="remove-icon"><RioIcon :alias="CHIP_ICON.remove" /></slot
      ></span>
    </button>
    <span v-if="chip.showsRemoveBefore()" v-bind="chip.parts.removeBefore()">{{
      chip.removeText().before
    }}</span>
    <span v-if="chip.showsRemoveAfter()" v-bind="chip.parts.removeAfter()">{{
      chip.removeText().after
    }}</span>
  </span>
  <button
    v-else
    ref="toggle"
    v-expressive-corner-morph
    v-bind="mergePartAttrs(rest, chip.parts.root())"
    :class="attrs.class"
    :style="attrs.style"
    @click="chip.handleClick"
  >
    <span v-bind="chip.parts.touch()" />
    <span ref="state" v-bind="chip.parts.state()" />
    <span v-if="chip.showsIcon()" v-bind="chip.parts.icon()">
      <slot v-if="chip.showsSelectedIcon()" name="selected-icon"
        ><RioIcon :alias="CHIP_ICON.selected"
      /></slot>
      <slot v-else name="icon" />
    </span>
    <span v-bind="chip.parts.label()"><slot /></span>
    <span v-if="chip.showsTrailing()" v-bind="chip.parts.trailing()">
      <slot name="dropdown-icon"><RioIcon :alias="CHIP_ICON.dropdown" /></slot>
    </span>
  </button>
</template>
