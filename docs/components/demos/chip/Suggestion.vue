<script setup lang="ts">
import { RioBaselineSuggestionChip, RioChipSet } from '@rio-m3e/vue';
import { ref } from 'vue';

const reply = ref('');
</script>

<template>
  <RioChipSet aria-label="Suggested replies">
    <RioBaselineSuggestionChip
      v-for="text in ['Sounds good', 'See you then', 'Can we move it?']"
      :key="text"
      @click="reply = text"
    >
      {{ text }}
    </RioBaselineSuggestionChip>
  </RioChipSet>
  <p v-if="reply">Reply: {{ reply }}</p>
</template>
