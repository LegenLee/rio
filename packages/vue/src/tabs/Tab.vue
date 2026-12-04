<script setup lang="ts">
import { createTab, type TabProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/tabs.css';
import { inject, onBeforeUnmount, useTemplateRef } from 'vue';
import Badge from '../badge/Badge.vue';
import { useLocale, useMessages } from '../locale/locale';
import { vRipple } from '../ripple/ripple';
import { tabsKey } from './context';

const props = defineProps<Omit<TabProps, 'locale'>>();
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
    }) satisfies Record<keyof TabProps, unknown>,
  tabs: () => tabs,
  content: () => ({ icon: !!slots.default }),
  messages: () => messages.value,
});

const root = useTemplateRef<HTMLElement>('root');
const unregister = tabs?.register(
  () => props.value,
  () => root.value,
);
onBeforeUnmount(() => unregister?.());
</script>

<template>
  <button ref="root" v-ripple v-bind="tab.parts.root()" @click="tab.handleClick">
    <span v-bind="tab.parts.content()">
      <span v-if="tab.showsIcon()" v-bind="tab.parts.icon()">
        <Badge v-if="tab.badgeOnIcon()" :value="tab.badgeValue()" :locale="locale"><slot /></Badge>
        <slot v-else />
      </span>
      <span v-if="tab.showsLabel()" v-bind="tab.parts.label()">{{ label }}</span>
      <span v-if="tab.showsInlineBadge()" v-bind="tab.parts.badge()">
        <Badge :value="tab.badgeValue()" :locale="locale" />
      </span>
      <span v-bind="tab.parts.indicator()" />
    </span>
  </button>
</template>
