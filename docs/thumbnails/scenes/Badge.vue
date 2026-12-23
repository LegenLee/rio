<script lang="ts">
export const width = 224;
</script>

<script setup lang="ts">
import { mdiBellOutline, mdiEmailOutline, mdiForumOutline } from '@mdi/js';
import { RioBadge, RioIcon, RioIconButton } from '@rio-m3e/vue';
</script>

<template>
  <div class="row">
    <RioIconButton label="Inbox, 3 unread" variant="standard">
      <RioBadge :value="3"><RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" /></RioBadge>
    </RioIconButton>
    <RioIconButton label="Notifications, new notification" variant="standard">
      <RioBadge><RioIcon :icon="{ type: 'svg', path: mdiBellOutline }" /></RioBadge>
    </RioIconButton>
    <RioIconButton label="Chats, more than 999 unread" variant="standard">
      <RioBadge :value="1500"><RioIcon :icon="{ type: 'svg', path: mdiForumOutline }" /></RioBadge>
    </RioIconButton>
  </div>
</template>

<style scoped>
.row {
  gap: 24px;
}
</style>
