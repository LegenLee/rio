<script setup lang="ts">
import { mdiArchiveOutline, mdiDeleteOutline, mdiEmailOutline, mdiPencil } from '@mdi/js';
import { RioIcon, RioIconButton, RioToolbar } from '@rio-m3e/vue';
import { useTemplateRef } from 'vue';

const message = useTemplateRef('message');
</script>

<template>
  <!-- A column as high as the window: the message scrolls, the docked toolbar its last row -->
  <div class="window">
    <article ref="message">
      <p v-for="n in 20" :key="n" class="line">Line {{ n }} of the message</p>
    </article>
    <RioToolbar aria-label="Message" hide-on-scroll :scroll-target="message">
      <RioIconButton label="Archive" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiArchiveOutline }" />
      </RioIconButton>
      <RioIconButton label="Delete" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiDeleteOutline }" />
      </RioIconButton>
      <RioIconButton label="Mark as unread" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
      </RioIconButton>
      <RioIconButton label="Reply">
        <RioIcon :icon="{ type: 'svg', path: mdiPencil }" />
      </RioIconButton>
    </RioToolbar>
  </div>
</template>

<style scoped>
.window {
  display: flex;
  flex-direction: column;
  inline-size: min(100%, 412px);
  block-size: 320px;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

article {
  flex: auto;
  min-block-size: 0;
  overflow: auto;
}

.line {
  margin: 0;
  padding: 12px 16px;
}
</style>
