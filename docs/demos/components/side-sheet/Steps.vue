<script setup>
import { RioButton, RioList, RioListItem, RioSideSheet } from '@rio-m3e/vue';
import { ref } from 'vue';

const topics = {
  Notifications: 'Choose which messages notify you.',
  Privacy: 'Choose who can see your profile.',
  Language: 'Choose the language of the app.',
};
const open = ref(false);
const topic = ref();
const start = () => {
  topic.value = undefined;
  open.value = true;
};
</script>

<template>
  <RioButton variant="tonal" @click="start">Settings</RioButton>

  <RioSideSheet
    v-model:open="open"
    modal
    :headline="topic ?? 'Settings'"
    :back-button="!!topic"
    @back="topic = undefined"
  >
    <p v-if="topic" class="text">{{ topics[topic] }}</p>
    <RioList v-else>
      <RioListItem v-for="(_, name) in topics" :key="name" @click="topic = name">
        {{ name }}
      </RioListItem>
    </RioList>
  </RioSideSheet>
</template>

<style scoped>
.text {
  margin: 0;
}
</style>
