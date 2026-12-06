<script setup lang="ts">
import {
  createNavigationRailItem,
  type AccentColor,
  type NavigationRailItemProps,
  type NavigationRailValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/navigation-rail.css';
import { computed, inject, useAttrs, useTemplateRef } from 'vue';
import Badge from '../badge/Badge.vue';
import { useLocale, useMessages } from '../locale/locale';
import { useRipple } from '../ripple/ripple';
import { navigationRailKey } from './context';
import type { ActionAttrs } from '../attrs/attrs';

defineOptions({ inheritAttrs: false });

const props = defineProps<
  {
    /** Identifies the destination: the active one's is the rail's `v-model`. */
    value?: NavigationRailValue;
    /** The destination's name, under the icon or beside it */
    label: string;
    /** Makes the item a link to this address. */
    href?: string;
    /**
     * A badge on the icon: `true` for a small one, a dot, or a count or a short label for a large
     * one. Its text is read after the destination's name.
     */
    badge?: boolean | number | string;
    /**
     * The theme color it takes while active: `'primary'`, `'tertiary'`, `'error'`, or a static
     * color of the theme. Without it, the spec's, or the rail's color.
     */
    color?: AccentColor;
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

// `class` and `style` go to the `<li>`; every other attribute and listener goes to the action.
const attrs = useAttrs();
const rest = computed(() => {
  const { class: _class, style: _style, ...others } = attrs;
  return others;
});

const rail = inject(navigationRailKey, undefined);
// The rail's language and messages; an item on its own resolves its own.
const locale = rail?.locale ?? useLocale(() => undefined);
const messages = rail?.messages ?? useMessages('navigationRail', locale, () => undefined);
const item = createNavigationRailItem({
  // `satisfies` fails the build if a prop added to NavigationRailItemProps is missing here.
  props: () =>
    ({
      value: props.value,
      label: props.label,
      href: props.href,
      badge: props.badge,
      locale: locale.value,
      color: props.color,
    }) satisfies Record<keyof NavigationRailItemProps, unknown>,
  rail: () => rail ?? { isActive: () => false, choose: () => {} },
  content: () => ({ activeIcon: !!slots['active-icon'] }),
  messages: () => messages.value,
});

const onClick = (event: MouseEvent) => {
  if (item.handleClick(event)) props.onClick?.(event);
};

useRipple(useTemplateRef<HTMLElement>('action'), useTemplateRef<HTMLElement>('state'));
</script>

<template>
  <li v-bind="item.parts.root()" :class="attrs.class" :style="attrs.style">
    <component
      :is="item.isLink() ? 'a' : 'button'"
      ref="action"
      v-bind="{ ...item.parts.action(), ...rest }"
      @click="onClick"
    >
      <span v-bind="item.parts.content()">
        <span v-bind="item.parts.indicator()" />
        <span ref="state" v-bind="item.parts.state()" />
        <span v-bind="item.parts.icon()">
          <Badge v-if="item.showsBadge()" :value="item.badgeValue()" :locale="locale">
            <slot v-if="item.showsActiveIcon()" name="active-icon" />
            <slot v-else />
          </Badge>
          <template v-else>
            <slot v-if="item.showsActiveIcon()" name="active-icon" />
            <slot v-else />
          </template>
        </span>
        <span v-bind="item.parts.label()">{{ label }}</span>
      </span>
      <span v-bind="item.parts.underLabel()">{{ label }}</span>
    </component>
  </li>
</template>
