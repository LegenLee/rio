<script setup lang="ts">
// An input chip, as `RioInputChip` and `RioBaselineInputChip` render it, in the style `baseline`
// picks. Not exported.
import {
  CHIP_ICON,
  chipDefaults,
  createInputChip,
  mergePartAttrs,
  type InputChipProps,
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
import type { InputChipAppProps, InputChipEmits, InputChipSlots } from './props';
import RioIcon from '../icon/Icon.vue';
import { useIconOfAlias } from '../icon/icons';
import { useRestAttrs, type ActionAttrs } from '../attrs/attrs';

// `class` and `style` dress the whole chip; every other attribute, such as `aria-describedby`,
// and every listener belongs to the chip's action, or to the chip on a `removeOnly` one.
defineOptions({ inheritAttrs: false });

const {
  baseline,
  locale,
  messages,
  removeOnly,
  toggle,
  value,
  color,
  density,
  disabled,
  softDisabled,
} = defineProps<
  InputChipAppProps & {
    /** The baseline style, as `RioBaselineInputChip` has it, rather than the expressive one */
    baseline: boolean;
  } & /* @vue-ignore */ ActionAttrs
>();
// The chips around it keep the model when the app doesn't bind it; here it is always bound.
const selected = defineModel<boolean>({ default: chipDefaults.selected });
const emit = defineEmits<InputChipEmits>();
const slots = defineSlots<InputChipSlots>();

const attrs = useAttrs();
const rest = useRestAttrs();
const resolvedLocale = useLocale(() => locale);
const text = useMessages('chip', resolvedLocale, () => messages);
const id = useId();
const item = useChipSetItem();
// The app's registered icon, where its slot gives none
const checkIcon = useIconOfAlias(CHIP_ICON.selected);
const chip = createInputChip({
  // `satisfies` fails the build if a prop added to InputChipProps is missing here.
  props: () =>
    ({
      removeOnly,
      toggle,
      selected: selected.value,
      value,
      color,
      density,
      disabled,
      softDisabled,
    }) satisfies Record<keyof InputChipProps, unknown>,
  content: () => ({
    icon: !!slots.icon,
    avatar: !!slots.avatar,
    selectedIcon: !!slots['selected-icon'] || !!checkIcon.value,
  }),
  messages: () => text.value,
  id,
  set: item.set,
  key: item.key,
  onClick: (event) => emit('click', event),
  onChange: (next) => (selected.value = next),
  onRemove: () => emit('remove'),
  baseline,
});

useRipple(useTemplateRef<HTMLElement>('action'), useTemplateRef<HTMLElement>('state'));

// Only an expressive chip's corners spring; a baseline chip's keep their radius.
const vExpressiveCornerMorph = baseline ? {} : vCornerMorph;
</script>

<template>
  <span
    v-expressive-corner-morph
    v-bind="chip.isAction() ? chip.parts.root() : mergePartAttrs(rest, chip.parts.root())"
    :class="attrs.class"
    :style="attrs.style"
    @keydown="chip.handleKeydown"
  >
    <span ref="state" v-bind="chip.parts.state()" />
    <component
      :is="chip.isAction() ? 'button' : 'span'"
      ref="action"
      v-bind="chip.isAction() ? mergePartAttrs(rest, chip.parts.action()) : chip.parts.action()"
      @click="chip.handleClick"
    >
      <span v-bind="chip.parts.touch()" />
      <span v-if="chip.showsSelectedIcon()" v-bind="chip.parts.selectedIcon()"
        ><slot name="selected-icon"><RioIcon :alias="CHIP_ICON.selected" /></slot
      ></span>
      <span v-if="chip.showsAvatar()" v-bind="chip.parts.avatar()"><slot name="avatar" /></span>
      <span v-if="chip.showsIcon()" v-bind="chip.parts.icon()"><slot name="icon" /></span>
      <span v-bind="chip.parts.label()"><slot /></span>
    </component>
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
</template>
