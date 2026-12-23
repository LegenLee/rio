<script setup>
import {
  mdiEmail,
  mdiEmailOutline,
  mdiSend,
  mdiSendOutline,
  mdiStar,
  mdiStarOutline,
} from '@mdi/js';
import { RioIcon, RioNavigationRail, RioNavigationRailItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref('inbox');
</script>

<template>
  <div class="layout">
    <RioNavigationRail v-model="destination" label="Mail">
      <RioNavigationRailItem value="inbox" label="Inbox">
        <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiEmail }" /></template>
      </RioNavigationRailItem>
      <RioNavigationRailItem value="sent" label="Sent">
        <RioIcon :icon="{ type: 'svg', path: mdiSendOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiSend }" /></template>
      </RioNavigationRailItem>
      <RioNavigationRailItem value="starred" label="Starred">
        <RioIcon :icon="{ type: 'svg', path: mdiStarOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiStar }" /></template>
      </RioNavigationRailItem>
    </RioNavigationRail>
    <div class="content">{{ destination }}</div>
  </div>
</template>

<style scoped>
/* The rail at the leading edge, as high as the layout, beside the content */
.layout {
  display: flex;
  block-size: 320px;
  inline-size: 100%;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

.content {
  flex: auto;
  padding: 44px 24px;
  color: var(--rio-color-on-surface);
}
</style>
