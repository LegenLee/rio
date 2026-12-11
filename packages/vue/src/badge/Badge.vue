<script setup lang="ts">
import { createBadge, type BadgeProps } from '@rio-m3e/core';
import '@rio-m3e/styles/badge.css';
import { useLocale } from '../locale/locale';

// No defaults here: core fills them in.
const { value, max, locale, color, variant } = defineProps<BadgeProps>();
const slots = defineSlots<{
  /** What the badge marks, as an icon: the badge sits at its upper trailing corner. */
  default?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
// `satisfies` fails the build if a prop added to BadgeProps is missing here.
const badge = createBadge({
  props: () =>
    ({ value, max, locale: resolvedLocale.value, color, variant }) satisfies Record<
      keyof BadgeProps,
      unknown
    >,
  content: () => ({ anchor: !!slots.default }),
});
</script>

<template>
  <span v-if="badge.showsAnchor()" v-bind="badge.parts.anchor()">
    <slot />
    <span v-bind="badge.parts.root()">{{ badge.label() }}</span>
  </span>
  <span v-else v-bind="badge.parts.root()">{{ badge.label() }}</span>
</template>
