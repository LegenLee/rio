<script setup lang="ts">
import type { MessageOptions, PartialMessages } from '@rio-m3e/core';
import { computed, inject, provide, toRef } from 'vue';
import { localeKey, messagesKey } from './locale';

const { locale, messages } = defineProps<{
  /**
   * A language tag, such as `ko` or `en-GB`, for Rio's components inside. Without one, the language
   * around it stays.
   */
  locale?: string;
  /**
   * Message tables by language tag, for Rio's components inside, over those around it: an outer
   * provider's, and the app's (`createRio`). What they leave out stays as it is around it.
   */
  messages?: Record<string, PartialMessages>;
}>();
defineSlots<{
  /**
   * What takes the language and the messages: every Rio component inside it, each one's own
   * `locale` and `messages` coming first
   */
  default?: () => unknown;
}>();

const outerLocale = inject(localeKey, undefined);
provide(
  localeKey,
  toRef(() => locale ?? outerLocale?.value),
);

const outerMessages = inject(messagesKey, undefined);
/** The options, which go over the ones around them, and which a provider inside puts its own over */
const options = computed<MessageOptions>(() => ({ messages, outer: outerMessages?.value }));
provide(messagesKey, options);
</script>

<template>
  <slot />
</template>
