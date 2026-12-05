<script setup lang="ts">
import { mdiBellOutline, mdiEmailOutline, mdiForumOutline } from '@mdi/js';
import { RioBadge, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref } from 'vue';

const unread = ref(3);
</script>

<template>
  <!-- The badge sits on the icon; the button's label says what it says. -->
  <RioIconButton
    :label="unread ? `Inbox, ${unread} unread` : 'Inbox'"
    variant="standard"
    @click="unread = 0"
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
  <RioIconButton label="Chats, more than 999 unread" variant="standard">
    <RioBadge :value="1500">
      <RioIcon :icon="{ type: 'svg', path: mdiForumOutline }" />
    </RioBadge>
  </RioIconButton>
</template>
