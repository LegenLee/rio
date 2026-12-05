<script setup lang="ts">
import { createNavigationRailSection, type NavigationRailSectionProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/navigation-rail.css';
import { useId } from 'vue';

const { label } = defineProps<NavigationRailSectionProps>();
defineSlots<{
  /** The section's destinations (`RioNavigationRailItem`), which only an expanded rail shows */
  default?: () => unknown;
}>();

const section = createNavigationRailSection({
  // `satisfies` fails the build if a prop added to NavigationRailSectionProps is missing here.
  props: () => ({ label }) satisfies Record<keyof NavigationRailSectionProps, unknown>,
  ids: { label: `${useId()}-label` },
});
</script>

<template>
  <li v-bind="section.parts.root()">
    <span v-if="section.showsLabel()" v-bind="section.parts.label()">{{ label }}</span>
    <ul v-bind="section.parts.items()">
      <slot />
    </ul>
  </li>
</template>
