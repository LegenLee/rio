<script setup>
import { mdiBellOutline, mdiEmailOutline } from '@mdi/js';
import { RioBadge, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref } from 'vue';

const unread = ref(3);
</script>

<template>
  <!-- The button's label says what its badge says. Pressed, the messages are read. -->
  <RioIconButton
    :label="unread ? `Inbox, ${unread} unread` : 'Inbox'"
    variant="standard"
    @click="unread = unread ? 0 : 3"
  >
    <RioBadge v-if="unread" :value="unread">
      <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
    </RioBadge>
    <RioIcon v-else :icon="{ type: 'svg', path: mdiEmailOutline }" />
  </RioIconButton>
  <RioIconButton label="Notifications, new notification" variant="standard">
    <RioBadge>
      <RioIcon :icon="{ type: 'svg', path: mdiBellOutline }" />
    </RioBadge>
  </RioIconButton>
</template>
