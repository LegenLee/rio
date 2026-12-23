<script setup>
import { mdiBookmark, mdiBookmarkOutline, mdiInboxOutline, mdiOpenInNew } from '@mdi/js';
import { RioIcon, RioIconButton, RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const opened = ref(0);
const saved = ref(false);
</script>

<template>
  <RioList class="list">
    <!-- A button, with an action of its own at the end -->
    <RioListItem @click="opened++">
      <template #leading><RioIcon :icon="{ type: 'svg', path: mdiInboxOutline }" /></template>
      Inbox
      <template #supporting>Opened {{ opened }} times</template>
      <template #trailing>
        <RioIconButton v-model="saved" toggle variant="standard" label="Bookmark">
          <RioIcon :icon="{ type: 'svg', path: mdiBookmarkOutline }" />
          <template #selected-icon>
            <RioIcon :icon="{ type: 'svg', path: mdiBookmark }" />
          </template>
        </RioIconButton>
      </template>
    </RioListItem>
    <!-- A link -->
    <RioListItem href="https://m3.material.io/components/lists" target="_blank" rel="noopener">
      <template #leading><RioIcon :icon="{ type: 'svg', path: mdiOpenInNew }" /></template>
      Guidelines
      <template #supporting>m3.material.io</template>
    </RioListItem>
  </RioList>
</template>

<style scoped>
.list {
  inline-size: min(360px, 100%);
}
</style>
