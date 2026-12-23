<script setup>
import { RioButton, RioSnackbarHost } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const allMails = () => ['Trip to the mountains', 'Lunch on Friday', 'Your order shipped'];
const mails = ref(allMails());
const snackbar = useTemplateRef('snackbar');
const archive = async () => {
  const mail = mails.value.shift();
  const result = await snackbar.value.show({
    message: 'Conversation archived',
    action: 'Undo',
    dismissible: true,
  });
  if (result === 'action') mails.value.unshift(mail);
};
const reset = () => {
  mails.value = allMails();
};
</script>

<template>
  <RioButton variant="tonal" :disabled="!mails.length" @click="archive">Archive</RioButton>
  <RioButton variant="text" @click="reset">Reset</RioButton>
  <span>{{ mails[0] ?? 'No mail left' }}</span>
  <!-- Alt+G moves the focus to the snackbar's buttons. -->
  <RioSnackbarHost ref="snackbar" shortcut="Alt+G" />
</template>
