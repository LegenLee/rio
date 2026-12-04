<script setup lang="ts">
import { mdiArrowLeft, mdiMagnify } from '@mdi/js';
import { RioAppBar, RioButton, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const page = useTemplateRef('page');
const behavior = ref<'collapse' | 'hide' | 'pinned'>('collapse');
</script>

<template>
  <div class="choices">
    <RioButton
      v-for="choice in ['collapse', 'hide', 'pinned'] as const"
      :key="choice"
      :variant="behavior === choice ? 'tonal' : 'text'"
      size="xsmall"
      @click="behavior = choice"
    >
      {{ choice }}
    </RioButton>
  </div>
  <!-- In an app the window scrolls, which the bar follows without a scroll target. -->
  <div ref="page" class="page">
    <RioAppBar
      variant="medium-flexible"
      headline="Notes"
      :heading-level="2"
      :scroll-behavior="behavior"
      :scroll-target="page"
      class="bar"
    >
      <template #leading>
        <RioIconButton label="Back" variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiArrowLeft }" />
        </RioIconButton>
      </template>
      <template #trailing>
        <RioIconButton label="Search" variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
        </RioIconButton>
      </template>
    </RioAppBar>
    <p v-for="n in 20" :key="n" class="note">Note {{ n }}</p>
  </div>
</template>

<style scoped>
.choices {
  display: flex;
  gap: 8px;
  margin-block-end: 8px;
}

.page {
  inline-size: 100%;
  block-size: 280px;
  overflow: auto;
}

/* The bar stays at the top of what scrolls, as it moves. */
.bar {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
}

.note {
  margin: 0;
  padding: 12px 16px;
}
</style>
