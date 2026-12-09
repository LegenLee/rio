<script setup lang="ts">
import { createNavigationRailItem, type NavigationRailItemProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/navigation-rail.css';
import { inject, useAttrs } from 'vue';
import DestinationItem from '../destination/DestinationItem.vue';
import { useLocale, useMessages } from '../locale/locale';
import { navigationRailKey } from './context';
import type { ActionAttrs } from '../attrs/attrs';

// `class` and `style` go to the `<li>`; every other attribute and listener goes to the action.
defineOptions({ inheritAttrs: false });

const { value, label, href, badge, color, onClick } = defineProps<
  Omit<NavigationRailItemProps, 'locale'> & {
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
const rail = inject(navigationRailKey, undefined);
// The rail's language and messages; an item on its own resolves its own.
const locale = rail?.locale ?? useLocale(() => undefined);
const messages = rail?.messages ?? useMessages('navigationRail', locale, () => undefined);
const item = createNavigationRailItem({
  // `satisfies` fails the build if a prop added to NavigationRailItemProps is missing here.
  props: () =>
    ({
      value,
      label,
      href,
      badge,
      locale: locale.value,
      color,
    }) satisfies Record<keyof NavigationRailItemProps, unknown>,
  rail: () => rail,
  content: () => ({ activeIcon: !!slots['active-icon'] }),
  messages: () => messages.value,
  onClick: (event) => onClick?.(event),
});
</script>

<template>
  <DestinationItem v-bind="attrs" :item :label :locale>
    <slot />
    <template #active-icon><slot name="active-icon" /></template>
    <template #after>
      <span v-bind="item.parts.underLabel()">{{ label }}</span>
    </template>
  </DestinationItem>
</template>
