<script setup lang="ts">
import { RioTab, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';

const hours = ['Dawn', 'Morning', 'Noon', 'Afternoon', 'Dusk', 'Evening', 'Night', 'Midnight'];
const hour = ref('Noon');
</script>

<template>
  <div class="window">
    <!-- Each tab as wide as its label; the row scrolls, the selected tab brought to its middle -->
    <RioTabs v-model="hour" scrollable label="The sky">
      <RioTab v-for="h in hours" :key="h" :value="h" :label="h" />
    </RioTabs>
    <p class="sky">The sky at {{ hour.toLowerCase() }}</p>
  </div>
</template>

<style scoped>
.window {
  inline-size: min(100%, 412px);
  border: 1px solid var(--rio-color-outline-variant);
}

.sky {
  margin: 0;
  padding: 16px;
}
</style>
