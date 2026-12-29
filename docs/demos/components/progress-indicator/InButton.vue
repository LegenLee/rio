<script setup>
import { RioButton, RioCircularProgress } from '@rio-m3e/vue';
import { onBeforeUnmount, ref } from 'vue';

const uploading = ref(false);
const progress = ref(0);
let timer;

const stop = () => {
  clearInterval(timer);
  uploading.value = false;
};
const upload = () => {
  uploading.value = true;
  progress.value = 0;
  timer = setInterval(() => {
    progress.value += 10;
    if (progress.value >= 100) stop();
  }, 600);
};
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <RioButton @click="uploading ? stop() : upload()">
    <template v-if="uploading" #icon>
      <!-- In a button: the label's color, no track, and the flat shape at this size -->
      <RioCircularProgress
        :value="progress"
        :max="100"
        :size="20"
        :thickness="3"
        style="--rio-progress-color: currentColor; --rio-progress-track-color: transparent"
      />
    </template>
    {{ uploading ? 'Cancel upload' : 'Upload' }}
  </RioButton>
</template>
