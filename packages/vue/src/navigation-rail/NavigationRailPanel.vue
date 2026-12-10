<script setup lang="ts">
// The rail's content, a `<nav>`: the header, with the menu button and the FAB, then the
// destinations. The rail renders it in its place, and again in its modal while that shows: there,
// without the app's template refs (`without-refs.ts`). Not exported.
import type { NavigationRailApi } from '@rio-m3e/core';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import RioIcon from '../icon/Icon.vue';
import { WithoutRefs } from './without-refs';

const { rail, inModal } = defineProps<{
  rail: NavigationRailApi;
  /** Whether it is the modal's content, laid out expanded, rather than the rail's own */
  inModal: boolean;
}>();
defineSlots<{
  /** The destinations and sections */
  default?: () => unknown;
  /** The FAB, with whether this content is laid out expanded */
  fab?: (props: { expanded: boolean }) => unknown;
  'expand-icon'?: () => unknown;
  'collapse-icon'?: () => unknown;
}>();
</script>

<template>
  <nav v-bind="inModal ? rail.parts.modalPanel() : rail.parts.panel()">
    <div v-if="rail.showsHeader()" v-bind="rail.parts.header()">
      <div v-if="rail.showsMenu()" v-bind="rail.parts.menu()">
        <IconButton v-bind="innerButtonProps(rail.menuButton(inModal))" @click="rail.toggle()">
          <slot v-if="rail.expandedIn(inModal)" name="collapse-icon">
            <RioIcon :alias="rail.menuButton(inModal).icon" />
          </slot>
          <slot v-else name="expand-icon"><RioIcon :alias="rail.menuButton(inModal).icon" /></slot>
        </IconButton>
      </div>
      <div v-if="rail.showsFab()" v-bind="rail.parts.fab()">
        <WithoutRefs v-if="inModal" :content="$slots.fab" :slot-props="{ expanded: true }" />
        <slot v-else name="fab" :expanded="rail.expandedIn(false)" />
      </div>
    </div>
    <ul v-bind="rail.parts.items()">
      <WithoutRefs v-if="inModal" :content="$slots.default" />
      <slot v-else />
    </ul>
  </nav>
</template>
