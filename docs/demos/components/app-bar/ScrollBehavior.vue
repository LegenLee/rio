<script setup>
import { mdiArrowLeft, mdiMagnify } from '@mdi/js';
import { RioAppBar, RioButton, RioButtonGroup, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const content = useTemplateRef('content');
const behavior = ref('pinned');
</script>

<template>
  <RioButtonGroup v-model="behavior" selection="single" required aria-label="Scroll behavior">
    <RioButton v-for="b in ['pinned', 'hide', 'collapse']" :key="b" :value="b" variant="tonal">
      {{ b }}
    </RioButton>
  </RioButtonGroup>

  <!-- A column as high as the window: the bar, and what scrolls below it -->
  <div class="window">
    <RioAppBar
      variant="medium-flexible"
      headline="Notes"
      :heading-level="2"
      :scroll-behavior="behavior"
      :scroll-target="content"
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
    <div ref="content" class="content">
      <p v-for="n in 20" :key="n" class="note">Note {{ n }}</p>
    </div>
  </div>
</template>

<style scoped>
.window {
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  block-size: 320px;
  overflow: clip;
  border: 1px solid var(--rio-color-outline-variant);
}

/* The rest of the column, which takes the room the bar gives as it goes */
.content {
  flex: 1;
  overflow: auto;
}

.note {
  margin: 0;
  padding: 12px 16px;
}
</style>
