<script setup>
import { mdiCarrot, mdiFruitCherries, mdiLeaf, mdiPackageVariantClosed } from '@mdi/js';
import { RioIcon, RioTab, RioTabGroup, RioTabPanel, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';

const shelf = ref('vegetables');
const kept = ref('fresh');
</script>

<template>
  <div class="window">
    <RioTabs v-model="shelf" label="Pantry">
      <RioTab value="vegetables" label="Vegetables">
        <RioIcon :icon="{ type: 'svg', path: mdiCarrot }" />
      </RioTab>
      <RioTab value="fruits" label="Fruits">
        <RioIcon :icon="{ type: 'svg', path: mdiFruitCherries }" />
      </RioTab>
    </RioTabs>

    <!-- Within the content of the tab above -->
    <RioTabGroup v-model="kept">
      <RioTabs variant="secondary" label="Kept">
        <RioTab value="fresh" label="Fresh">
          <RioIcon :icon="{ type: 'svg', path: mdiLeaf }" />
        </RioTab>
        <RioTab value="stored" label="Stored">
          <RioIcon :icon="{ type: 'svg', path: mdiPackageVariantClosed }" />
        </RioTab>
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
  min-block-size: 96px;
  padding: 16px;
}
</style>
