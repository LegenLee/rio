<script setup lang="ts">
import { computed } from 'vue';

// Draws text with `{name}` placeholders in it, each filled by the slot of that name, so a string
// from `useTexts` can hold an element, such as a link, where its language's word order puts it.
const { text } = defineProps<{
  /**
   * The text, with `{name}` where the slot `name` goes, as `'Read {guide} first.'`. A name is
   * letters, digits, and `_`; a placeholder without its slot shows as it is written.
   */
  text: string;
}>();
defineSlots<Record<string, () => unknown>>();

/** The text's parts in order: plain text at even indexes, a placeholder (`{name}`) at odd ones */
const parts = computed(() => text.split(/(\{\w+\})/));
</script>

<template>
  <template v-for="(part, i) in parts" :key="i">
    <slot v-if="i % 2" :name="part.slice(1, -1)">{{ part }}</slot>
    <template v-else-if="part">{{ part }}</template>
  </template>
</template>
