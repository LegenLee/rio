<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';

const { column = false, scroll = false } = defineProps<{
  /** Stacks the demo's elements, each as wide as the box, instead of wrapping them in a row. */
  column?: boolean;
  /**
   * Scrolls an element wider than the box, as on a narrow screen, sideways inside it, rather than
   * letting it spill out. Not for a demo with something that shows past its element, as a slider's
   * value indicator, which the box would cut off.
   */
  scroll?: boolean;
}>();

defineSlots<{
  /** The live example. */
  default?: () => unknown;
}>();

// A demo's own headings, as a sheet's headline, stay out of the page's outline: VitePress skips the
// ones with this class, and collects the outline after the page's components mount. It also skips
// lower headings up to the next one of the same level, so a page with a `###` right after such a
// demo's `##` section would lose it.
const root = useTemplateRef('root');
onMounted(() => {
  for (const heading of root.value!.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    heading.classList.add('ignore-header');
  }
});
</script>

<template>
  <!-- vp-raw keeps VitePress's content and reset styles out, so a demo looks the way it does in
       an app without a CSS reset (see postcss.config.mjs). -->
  <div ref="root" class="demo vp-raw" :class="{ column, scroll }">
    <slot />
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-block: 16px;
  padding: 24px;
  border: 1px solid var(--rio-color-outline-variant);
  border-radius: var(--rio-shape-corner-large);
  background: var(--rio-color-surface);
  color: var(--rio-color-on-surface);
  font: var(--rio-typescale-body-large);
  letter-spacing: var(--rio-typescale-body-large-tracking);
}

.column {
  display: grid;
}

.scroll {
  overflow-x: auto;
}
</style>
