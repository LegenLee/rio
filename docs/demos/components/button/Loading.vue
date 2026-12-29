<script setup>
import { mdiSend } from '@mdi/js';
import { RioButton, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const saving = ref(false);
const save = () => {
  saving.value = true;
  setTimeout(() => (saving.value = false), 3000);
};

const sending = ref(false);
const send = () => {
  sending.value = true;
  setTimeout(() => (sending.value = false), 3000);
};
</script>

<template>
  <RioButton :loading="saving" @click="save">Save</RioButton>
  <RioButton variant="tonal" :loading="sending && 'leading'" @click="send">
    <template #icon>
      <RioIcon :icon="{ type: 'svg', path: mdiSend }" />
    </template>
    {{ sending ? 'Sending' : 'Send' }}
  </RioButton>
</template>
