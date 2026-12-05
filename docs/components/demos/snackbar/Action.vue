<script setup lang="ts">
import { RioButton, RioSnackbarHost, type SnackbarController } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const snackbar = useTemplateRef<SnackbarController>('snackbar');
const inbox = ref(['Trip to the mountains', 'Lunch on Friday', 'Your order shipped']);
const archive = async () => {
  const subject = inbox.value.shift();
  if (subject === undefined) return;
  // With an action, it stays until the action is pressed or it is closed.
  const result = await snackbar.value?.show({
    message: 'Conversation archived',
    action: 'Undo',
    dismissible: true,
  });
  if (result === 'action') inbox.value.unshift(subject);
};
</script>

<template>
  <div class="row">
    <RioButton variant="tonal" :disabled="!inbox.length" @click="archive">
      Archive “{{ inbox[0] ?? 'nothing' }}”
    </RioButton>
    <span>{{ inbox.length }} in the inbox</span>
  </div>
  <!-- Alt+G moves the focus to the snackbar's buttons. -->
  <RioSnackbarHost ref="snackbar" shortcut="Alt+G" />
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
</style>
