<script setup lang="ts">
import { mdiBarley, mdiCarrot, mdiFruitCherries } from '@mdi/js';
import { RioIcon, RioTab, RioTabGroup, RioTabPanel, RioTabPanels, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';

const shelves = [
  {
    value: 'vegetables',
    label: 'Vegetables',
    icon: mdiCarrot,
    items: ['Potato', 'Carrot', 'Onion'],
  },
  {
    value: 'fruits',
    label: 'Fruits',
    icon: mdiFruitCherries,
    items: ['Apple', 'Cherry'],
    fresh: 2,
  },
  { value: 'grains', label: 'Grains', icon: mdiBarley, items: ['Rice', 'Barley', 'Oats'] },
];
const shelf = ref('vegetables');
</script>

<template>
  <!-- The group ties each tab to its panel, and holds the selection for both -->
  <RioTabGroup v-model="shelf">
    <div class="window">
      <RioTabs label="Pantry">
        <RioTab
          v-for="s in shelves"
          :key="s.value"
          :value="s.value"
          :label="s.label"
          :badge="s.fresh"
        >
          <RioIcon :icon="{ type: 'svg', path: s.icon }" />
        </RioTab>
      </RioTabs>
      <!-- Side by side: they slide to the selected one, and a swipe moves between them -->
      <RioTabPanels>
        <RioTabPanel v-for="s in shelves" :key="s.value" :value="s.value" class="panel">
          <p v-for="item in s.items" :key="item">{{ item }}</p>
        </RioTabPanel>
      </RioTabPanels>
    </div>
  </RioTabGroup>
</template>

<style scoped>
.window {
  inline-size: min(100%, 412px);
  border: 1px solid var(--rio-color-outline-variant);
}

.panel {
  min-block-size: 160px;
  padding: 8px 16px;
}

.panel p {
  margin: 8px 0;
}
</style>
