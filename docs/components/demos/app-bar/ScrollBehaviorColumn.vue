<script setup lang="ts">
import { mdiArrowLeft, mdiMagnify } from '@mdi/js';
import { RioAppBar, RioButton, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const main = useTemplateRef('main');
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
  <!-- In an app the column is as high as the window, and the router's pages go in a `<main>`
       where `.main` is: the docs page has its own. -->
  <div class="app">
    <RioAppBar
      variant="medium-flexible"
      headline="Notes"
      :heading-level="2"
      :scroll-behavior="behavior"
      :scroll-target="main"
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
    <div ref="main" class="main">
      <p v-for="n in 20" :key="n" class="note">Note {{ n }}</p>
    </div>
  </div>
</template>

<style scoped>
.choices {
  display: flex;
  gap: 8px;
  margin-block-end: 8px;
}

/* The hiding bar goes up past the column's top, which isn't the window's here. */
.app {
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  block-size: 280px;
  overflow: clip;
}

/* The rest of the column, which takes the room the bar gives as it goes */
.main {
  flex: 1;
  overflow: auto;
}

.note {
  margin: 0;
  padding: 12px 16px;
}
</style>
