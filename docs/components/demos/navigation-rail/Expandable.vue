<script setup lang="ts">
import {
  mdiEmail,
  mdiEmailOutline,
  mdiLabelOutline,
  mdiPencilOutline,
  mdiSend,
  mdiSendOutline,
  mdiStar,
  mdiStarOutline,
} from '@mdi/js';
import {
  RioFab,
  RioIcon,
  RioNavigationRail,
  RioNavigationRailItem,
  RioNavigationRailSection,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref<string | number>('inbox');
const expanded = ref(false);
</script>

<template>
  <div class="layout">
    <RioNavigationRail v-model="destination" v-model:expanded="expanded" menu label="Mail">
      <template #fab="{ expanded: extended }">
        <RioFab label="Compose" :extended="extended">
          <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
        </RioFab>
      </template>
      <RioNavigationRailItem value="inbox" label="Inbox" :badge="3">
        <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiEmail }" /></template>
      </RioNavigationRailItem>
      <RioNavigationRailItem value="sent" label="Sent">
        <RioIcon :icon="{ type: 'svg', path: mdiSendOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiSend }" /></template>
      </RioNavigationRailItem>
      <RioNavigationRailItem value="starred" label="Starred" badge>
        <RioIcon :icon="{ type: 'svg', path: mdiStarOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiStar }" /></template>
      </RioNavigationRailItem>
      <!-- Only the expanded rail shows a section. -->
      <RioNavigationRailSection label="Labels">
        <RioNavigationRailItem value="work" label="Work">
          <RioIcon :icon="{ type: 'svg', path: mdiLabelOutline }" />
        </RioNavigationRailItem>
        <RioNavigationRailItem value="travel" label="Travel">
          <RioIcon :icon="{ type: 'svg', path: mdiLabelOutline }" />
        </RioNavigationRailItem>
      </RioNavigationRailSection>
    </RioNavigationRail>
    <main class="content">{{ destination }}</main>
  </div>
</template>

<style scoped>
/* The rail at the leading edge, as high as the layout, beside the content */
.layout {
  display: flex;
  block-size: 520px;
  inline-size: 100%;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

.content {
  flex: auto;
  padding: 44px 24px;
  color: var(--rio-color-on-surface);
  font: var(--rio-typescale-body-large);
}
</style>
