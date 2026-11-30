<script setup lang="ts">
import {
  mdiEmail,
  mdiEmailOutline,
  mdiMenu,
  mdiSend,
  mdiSendOutline,
  mdiStar,
  mdiStarOutline,
} from '@mdi/js';
import {
  RioIcon,
  RioIconButton,
  RioNavigationRail,
  RioNavigationRailItem,
  RioSwitch,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref<string | number>('inbox');
const expanded = ref(false);
const hidden = ref(false);
</script>

<template>
  <div class="layout">
    <RioNavigationRail
      v-model="destination"
      v-model:expanded="expanded"
      modal
      :hide-when-collapsed="hidden"
      menu
      label="Mail"
    >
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
    <main class="content">
      <!-- A rail that hides needs another way in, as a top app bar's menu button. -->
      <RioIconButton
        v-if="hidden"
        label="Navigation menu"
        variant="standard"
        :aria-expanded="String(expanded)"
        @click="expanded = true"
      >
        <RioIcon :icon="{ type: 'svg', path: mdiMenu }" />
      </RioIconButton>
      <label class="option">
        <RioSwitch v-model:selected="hidden" />
        Hide when collapsed
      </label>
      <p>{{ destination }}</p>
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  block-size: 360px;
  inline-size: 100%;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

.content {
  display: flex;
  flex: auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding: 44px 24px;
  color: var(--rio-color-on-surface);
  font: var(--rio-typescale-body-large);
}

.option {
  display: flex;
  align-items: center;
  gap: 12px;
}

.content p {
  margin: 0;
}
</style>
