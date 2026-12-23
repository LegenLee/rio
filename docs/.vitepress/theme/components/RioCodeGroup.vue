<script setup lang="ts">
import { RioTab, RioTabGroup, RioTabPanels, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';
import { useTexts } from '../i18n';

const { labels, variant = 'primary' } = defineProps<{
  /** The tabs' labels, one for each code block, in order */
  labels: string[];
  variant?: 'primary' | 'secondary';
}>();
defineSlots<{
  /** The code blocks, each in a `RioTabPanel` whose value is its index */
  default?: () => unknown;
}>();

const selected = ref(0);
const text = useTexts({ root: { label: 'Code' }, ko: { label: '코드' } });
</script>

<template>
  <div class="rio-code-group">
    <RioTabGroup v-model="selected">
      <!-- vp-raw keeps VitePress's styles off the tabs; the code blocks keep theirs. -->
      <div class="vp-raw">
        <RioTabs :variant="variant" :label="text.label">
          <RioTab v-for="(label, i) in labels" :key="i" :value="i" :label="label" />
        </RioTabs>
      </div>
      <!-- Code blocks scroll sideways themselves, so a swipe doesn't move between panels. -->
      <RioTabPanels :swipeable="false">
        <slot />
      </RioTabPanels>
    </RioTabGroup>
  </div>
</template>

<style scoped>
/* As VitePress's code blocks: the window's full width below 640px, a rounded box from there up */
.rio-code-group {
  margin: 16px -24px;
  overflow: hidden;
  background-color: var(--vp-code-block-bg);
}

@media (min-width: 640px) {
  .rio-code-group {
    margin: 16px 0;
    border-radius: 8px;
  }
}

/* The code blocks sit flush under the tabs. */
.rio-code-group :deep(div[class*='language-']) {
  margin: 0;
  border-radius: 0;
}
</style>
