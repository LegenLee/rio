<script setup lang="ts">
import { RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const message = ref('');
const reply = ref('');
</script>

<template>
  <RioTextField v-model="message" label="Message" multiline grow />
  <RioTextField
    v-model="reply"
    variant="outlined"
    label="Reply"
    multiline
    grow
    :max-rows="5"
    supporting-text="Up to five lines, then it scrolls"
  />
</template>
