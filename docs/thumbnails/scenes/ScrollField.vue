<script setup lang="ts">
import { RioScrollField } from '@rio-m3e/vue';
import { ref } from 'vue';

const hours = ref(2);
const minutes = ref(30);
</script>

<template>
  <div class="row">
    <RioScrollField v-model="hours" :min="0" :max="23" label="Hours" />
    <RioScrollField v-model="minutes" :min="0" :max="59" label="Minutes" />
  </div>
</template>
