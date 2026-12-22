<script setup>
import { mdiChevronDown, mdiClockOutline, mdiPlus } from '@mdi/js';
import { RioIcon, RioSplitButton } from '@rio-m3e/vue';
</script>

<template>
  <RioSplitButton menu-label="More watch options">
    <template #icon>
      <RioIcon :icon="{ type: 'svg', path: mdiClockOutline }" />
    </template>
    Watch later
    <template #menu-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
    </template>
  </RioSplitButton>

  <!-- With only an icon, `label` names the leading button -->
  <RioSplitButton label="Add" menu-label="More ways to add" variant="tonal">
    <template #icon>
      <RioIcon :icon="{ type: 'svg', path: mdiPlus }" />
    </template>
    <template #menu-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
    </template>
  </RioSplitButton>
</template>
