<script setup lang="ts">
import { createTab, mergePartAttrs, type TabProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/tabs.css';
import { h, inject, onBeforeUnmount, useTemplateRef, type FunctionalComponent } from 'vue';
import Badge from '../badge/Badge.vue';
import { useLocale, useMessages } from '../locale/locale';
import { vRipple } from '../ripple/ripple';
import Tooltip from '../tooltip/Tooltip.vue';
import { tabsKey } from './context';
import type { ActionAttrs } from '../attrs/attrs';

// The tab is a button inside a tooltip's trigger while it shows its icon alone: every attribute and
// listener goes to the button.
defineOptions({ inheritAttrs: false });

const props = defineProps<Omit<TabProps, 'locale'> & /* @vue-ignore */ ActionAttrs>();
const emit = defineEmits<{
  /** A click that isn't blocked: not on a disabled or soft-disabled tab */
  click: [event: MouseEvent];
}>();
const slots = defineSlots<{
  /** The icon: over the label in primary tabs, beside it in secondary ones, or alone */
  default?: () => unknown;
}>();

const tabs = inject(tabsKey, undefined);
// The tab list's language and messages; a tab on its own resolves its own.
const locale = tabs?.locale ?? useLocale(() => undefined);
const messages = tabs?.messages ?? useMessages('tabs', locale, () => undefined);
const tab = createTab({
  // `satisfies` fails the build if a prop added to TabProps is missing here.
  props: () =>
    ({
      value: props.value,
      label: props.label,
      badge: props.badge,
      locale: locale.value,
      disabled: props.disabled,
      softDisabled: props.softDisabled,
    }) satisfies Record<keyof TabProps, unknown>,
  tabs: () => tabs,
  content: () => ({ icon: !!slots.default }),
  messages: () => messages.value,
  onClick: (event) => emit('click', event),
});

/** Wraps the tab in a plain tooltip of its label while it shows its icon alone. */
const WithTooltip: FunctionalComponent = (_, { slots }) =>
  tab.showsTooltip() ? h(Tooltip, { text: props.label }, slots) : slots.default?.();

const root = useTemplateRef<HTMLElement>('root');
const unregister = tabs?.register(
  () => props.value,
  () => root.value,
  () => !!props.disabled,
);
onBeforeUnmount(() => unregister?.());
</script>

<template>
  <WithTooltip>
    <button
      ref="root"
      v-ripple
      v-bind="mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, tab.parts.root())"
      :class="$attrs.class"
      :style="$attrs.style"
      @click="tab.handleClick"
    >
      <span v-bind="tab.parts.touch()" />
      <span v-bind="tab.parts.content()">
        <span v-if="tab.showsIcon()" v-bind="tab.parts.icon()">
          <Badge v-if="tab.badgeOnIcon()" :value="tab.badgeValue()" :locale="locale"
            ><slot
          /></Badge>
          <slot v-else />
        </span>
        <span v-bind="tab.parts.label()">{{ label }}</span>
        <span v-if="tab.showsInlineBadge()" v-bind="tab.parts.badge()">
          <Badge :value="tab.badgeValue()" :locale="locale" />
        </span>
        <span v-bind="tab.parts.indicator()" />
      </span>
    </button>
  </WithTooltip>
</template>
