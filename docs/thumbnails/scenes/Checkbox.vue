<script setup lang="ts">
import { RioCheckbox } from '@rio-m3e/vue';
import { ref } from 'vue';

const email = ref(true);
const push = ref(false);
</script>

<template>
  <div class="column start">
    <label class="option"><RioCheckbox :selected="true" indeterminate /> Notifications</label>
    <label class="option"><RioCheckbox v-model="email" /> Email</label>
    <label class="option"><RioCheckbox v-model="push" /> Push</label>
  </div>
</template>
