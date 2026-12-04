<script setup lang="ts">
import { RioButton, RioButtonGroup } from '@rio-m3e/vue';
import { ref } from 'vue';

const last = ref('');
const actions = ['Reply', 'Reply all', 'Forward', 'Archive', 'Move to'];
</script>

<template>
  <!-- Drag the box's corner: the trailing buttons that don't fit go into the menu. -->
  <div class="box">
    <RioButtonGroup overflow aria-label="Message">
      <RioButton v-for="action in actions" :key="action" variant="tonal" @click="last = action">
        {{ action }}
      </RioButton>
    </RioButtonGroup>
  </div>
  <output>{{ last || 'Nothing yet' }}</output>
</template>

<style scoped>
.box {
  inline-size: 360px;
  max-inline-size: 100%;
  padding-block: 8px;
  overflow: hidden;
  resize: horizontal;
  border: 1px dashed var(--rio-color-outline-variant);
}
</style>
