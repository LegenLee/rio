<script setup lang="ts">
import { RioTab, RioTabGroup, RioTabPanel, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';

const shelf = ref('vegetables');
const kept = ref('fresh');
</script>

<template>
  <div class="window">
    <!-- Primary tabs on their own: their panels are the app's -->
    <RioTabs v-model="shelf" label="Pantry">
      <RioTab value="vegetables" label="Vegetables" />
      <RioTab value="fruits" label="Fruits" />
    </RioTabs>
    <!-- Secondary tabs under them, within the content -->
    <RioTabGroup v-model="kept">
      <RioTabs variant="secondary" label="Kept">
        <RioTab value="fresh" label="Fresh" />
        <RioTab value="stored" label="Stored" :badge="true" />
      </RioTabs>
      <RioTabPanel value="fresh" class="panel">Fresh {{ shelf }}</RioTabPanel>
      <RioTabPanel value="stored" class="panel">Stored {{ shelf }}</RioTabPanel>
    </RioTabGroup>
  </div>
</template>

<style scoped>
.window {
  inline-size: min(100%, 412px);
  border: 1px solid var(--rio-color-outline-variant);
}

.panel {
  min-block-size: 120px;
  padding: 16px;
}
</style>
