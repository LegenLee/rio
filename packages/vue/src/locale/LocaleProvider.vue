<script setup lang="ts">
import { inject, provide, toRef } from 'vue';
import { localeKey } from './locale';

const { locale } = defineProps<{
  /**
   * A language tag, such as `ko` or `en-GB`, for Rio's components inside. Without one, the language
   * around it stays.
   */
  locale?: string;
}>();
defineSlots<{
  /** What takes the language: every Rio component inside it without a `locale` of its own */
  default?: () => unknown;
}>();

const outer = inject(localeKey, undefined);
provide(
  localeKey,
  toRef(() => locale ?? outer?.value),
);
</script>

<template>
  <slot />
</template>
