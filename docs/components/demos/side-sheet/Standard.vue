<script setup lang="ts">
import { RioButton, RioCheckbox, RioSideSheet } from '@rio-m3e/vue';
import { reactive, ref } from 'vue';

const BRANDS = ['Aster', 'Birch', 'Cedar', 'Dune', 'Elm'];
const open = ref(false);
const applied = ref<string[]>([]);
const picked = reactive<Record<string, boolean>>({});
const toggle = () => {
  if (!open.value) for (const brand of BRANDS) picked[brand] = applied.value.includes(brand);
  open.value = !open.value;
};
const save = () => {
  applied.value = BRANDS.filter((brand) => picked[brand]);
  open.value = false;
};
</script>

<template>
  <!-- The sheet at the end of a row, after the content, which makes room for it -->
  <div class="layout">
    <main class="content">
      <RioButton variant="tonal" :aria-expanded="String(open)" @click="toggle">Filters</RioButton>
      <p>{{ applied.length ? applied.join(', ') : 'All brands' }}</p>
    </main>
    <RioSideSheet v-model:open="open" headline="Filters">
      <label v-for="brand in BRANDS" :key="brand" class="row">
        <RioCheckbox v-model:selected="picked[brand]" />{{ brand }}
      </label>
      <template #actions>
        <RioButton @click="save">Save</RioButton>
        <RioButton variant="outlined" @click="open = false">Cancel</RioButton>
      </template>
    </RioSideSheet>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  block-size: 400px;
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
  min-inline-size: 0;
  padding: 24px;
  color: var(--rio-color-on-surface);
  font: var(--rio-typescale-body-large);
}

.content p {
  margin: 0;
}

.row {
  display: flex;
  align-items: center;
  /* The checkbox's 48px target starts at the content's edge; its box sits 15px in. */
  margin-inline-start: -15px;
}
</style>
