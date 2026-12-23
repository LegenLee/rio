<script setup>
import { mdiAccountCircleOutline } from '@mdi/js';
import { RioIcon, RioList, RioListItem } from '@rio-m3e/vue';

const DIVIDERS = ['inset', 'text', 'text-inset', 'full'];
</script>

<template>
  <RioList class="list">
    <RioListItem v-for="divider in DIVIDERS" :key="divider" :divider="divider">
      <template #leading>
        <RioIcon :icon="{ type: 'svg', path: mdiAccountCircleOutline }" />
      </template>
      {{ divider }}
    </RioListItem>
  </RioList>
</template>

<style scoped>
.list {
  inline-size: min(360px, 100%);
}
</style>
