<script setup lang="ts">
import { createNavigationBarItem, type NavigationBarItemProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/navigation-bar.css';
import { inject, useAttrs } from 'vue';
import DestinationItem from '../destination/DestinationItem.vue';
import { useLocale, useMessages } from '../locale/locale';
import { navigationBarKey } from './context';
import type { ActionAttrs } from '../attrs/attrs';

// `class` and `style` go to the `<li>`; every other attribute and listener goes to the action.
defineOptions({ inheritAttrs: false });

const { value, label, href, badge, color, onClick } = defineProps<
  Omit<NavigationBarItemProps, 'locale'> & {
    /** The app's own click, after the item has chosen its destination */
    onClick?: (event: MouseEvent) => void;
  } & /* @vue-ignore */ ActionAttrs
>();
const slots = defineSlots<{
  /** The icon, outlined, for an inactive destination */
  default?: () => unknown;
  /** The icon while the destination is active, filled, in place of the default one */
  'active-icon'?: () => unknown;
}>();

// Passed on from `useAttrs()`: given `$attrs` in the template, vue-tsc would type the inner
// item's own props, `item` and `locale`, as attributes an app may give this one.
const attrs = useAttrs();
const bar = inject(navigationBarKey, undefined);
// The bar's language and messages; an item on its own resolves its own.
const locale = bar?.locale ?? useLocale(() => undefined);
const messages = bar?.messages ?? useMessages('navigationBar', locale, () => undefined);
const item = createNavigationBarItem({
  // `satisfies` fails the build if a prop added to NavigationBarItemProps is missing here.
  props: () =>
    ({
      value,
      label,
      href,
      badge,
      locale: locale.value,
      color,
    }) satisfies Record<keyof NavigationBarItemProps, unknown>,
  bar: () => bar,
  content: () => ({ activeIcon: !!slots['active-icon'] }),
  messages: () => messages.value,
  onClick: (event) => onClick?.(event),
});
</script>

<template>
  <DestinationItem v-bind="attrs" :item :label :locale>
    <slot />
    <template #active-icon><slot name="active-icon" /></template>
  </DestinationItem>
</template>
