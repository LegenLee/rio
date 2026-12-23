<script setup>
import { RioScrollField } from '@rio-m3e/vue';
import { ref } from 'vue';

const minutes = ref(15);
</script>

<template>
  <RioScrollField v-model="minutes" :max="60" :step="5" label="Minutes" />
  <span>Remind me in {{ minutes }} minutes</span>
</template>
