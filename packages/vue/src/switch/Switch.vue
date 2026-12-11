<script setup lang="ts">
import {
  attachCheckable,
  attachSwitchHandle,
  createSwitch,
  mergePartAttrs,
  switchDefaults,
  type SwitchProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/ripple.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/switch.css';
import { nextTick, useTemplateRef } from 'vue';
import { useRipple } from '../ripple/ripple';
import { useRestAttrs, type ControlAttrs } from '../attrs/attrs';
import { useAttached } from '../attach/attach';

// `class` and `style` dress the whole switch; every other attribute, such as `id`, `name`,
// `value`, `required`, or `aria-label`, and every listener belongs to the input.
defineOptions({ inheritAttrs: false });

const { color, density, disabled, softDisabled } = defineProps<
  Omit<SwitchProps, 'selected'> & /* @vue-ignore */ ControlAttrs
>();
/** Whether the switch is on, with `v-model`. The switch keeps it when it isn't bound. */
const selected = defineModel<boolean>({ default: switchDefaults.selected });
const slots = defineSlots<{
  /** Shown in the handle while the switch is on. Hidden from assistive technology. */
  'selected-icon'?: () => unknown;
  /** Shown in the handle while the switch is off. Hidden from assistive technology. */
  'unselected-icon'?: () => unknown;
}>();

const onChange = (next: boolean) => {
  selected.value = next;
  // The input shows the switch's state again: an app that binds it may not have followed.
  void nextTick(() => checkable()?.sync());
};
const sw = createSwitch({
  // `satisfies` fails the build if a prop added to SwitchProps is missing here.
  props: () =>
    ({ selected: selected.value, color, density, disabled, softDisabled }) satisfies Record<
      keyof SwitchProps,
      unknown
    >,
  content: () => ({
    selectedIcon: !!slots['selected-icon'],
    unselectedIcon: !!slots['unselected-icon'],
  }),
  onChange,
});

const root = useTemplateRef<HTMLSpanElement>('root');
const input = useTemplateRef<HTMLInputElement>('input');
const state = useTemplateRef<HTMLSpanElement>('state');
useRipple(input, state);
const checkable = useAttached(
  input,
  (element) =>
    attachCheckable(element, { checked: () => selected.value, blocked: sw.blocked, onChange }),
  { afterRender: (dom) => dom.sync() },
);
// The handle's motion, and its drag on the input
useAttached(root, (element) =>
  attachSwitchHandle(element, { input: input.value!, selected: () => selected.value, onChange }),
);
const rest = useRestAttrs();
</script>

<template>
  <span ref="root" v-bind="sw.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <input
      ref="input"
      v-bind="mergePartAttrs(rest, sw.parts.input())"
      @keydown="sw.handleKeydown"
    />
    <span v-bind="sw.parts.track()">
      <span ref="state" v-bind="sw.parts.state()" />
      <span v-bind="sw.parts.handle()">
        <span v-if="sw.showsIcon()" v-bind="sw.parts.icon()">
          <slot v-if="sw.showsSelectedIcon()" name="selected-icon" />
          <slot v-else name="unselected-icon" />
        </span>
      </span>
    </span>
  </span>
</template>
