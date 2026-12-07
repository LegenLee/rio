<script setup lang="ts">
import { mdiArchiveArrowDownOutline, mdiDotsVertical, mdiFlag, mdiFlagOutline } from '@mdi/js';
import type { SwipeSide } from '@rio-m3e/core';
import {
  RioButton,
  RioIcon,
  RioIconButton,
  RioList,
  RioListItem,
  RioMenu,
  RioMenuItem,
} from '@rio-m3e/vue';
import { reactive, ref } from 'vue';

interface Mail {
  id: number;
  from: string;
  subject: string;
  flagged: boolean;
  revealed?: SwipeSide;
}

const all: Mail[] = [
  { id: 1, from: 'Ana', subject: 'Photos from the trip', flagged: false },
  { id: 2, from: 'Book club', subject: 'Next month’s pick', flagged: true },
  { id: 3, from: 'Kofi', subject: 'Lunch on Friday?', flagged: false },
];
const inbox = reactive(all.map((mail) => ({ ...mail })));
const archive = (mail: Mail) => inbox.splice(inbox.indexOf(mail), 1);
// A flag stays, so the item closes once it's done.
const flag = (mail: Mail) => {
  mail.flagged = !mail.flagged;
  mail.revealed = undefined;
};
const restore = () => inbox.splice(0, inbox.length, ...all.map((mail) => ({ ...mail })));

// The single-pointer alternative the spec asks of every swipe: the same actions in a menu.
const menu = ref<{ mail: Mail; anchor: HTMLElement }>();
const open = ref(false);
const openMenu = (mail: Mail, event: MouseEvent) => {
  menu.value = { mail, anchor: event.currentTarget as HTMLElement };
  open.value = true;
};
</script>

<template>
  <!-- Swiped toward the start, an item reveals its actions; swiped on past them, it archives,
       its outermost action. -->
  <RioList variant="segmented" class="inbox">
    <RioListItem
      v-for="mail in inbox"
      :key="mail.id"
      v-model:revealed="mail.revealed"
      swipe="reveal-dismiss"
      @dismiss="archive(mail)"
    >
      {{ mail.from }}
      <template #supporting>{{ mail.subject }}</template>
      <template #trailing>
        <RioIconButton
          label="More options"
          variant="standard"
          aria-haspopup="menu"
          @click="openMenu(mail, $event)"
        >
          <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
        </RioIconButton>
      </template>
      <template #swipe-end>
        <RioIconButton
          :label="mail.flagged ? 'Unflag' : 'Flag'"
          size="medium"
          variant="tonal"
          @click="flag(mail)"
        >
          <RioIcon :icon="{ type: 'svg', path: mail.flagged ? mdiFlag : mdiFlagOutline }" />
        </RioIconButton>
        <RioIconButton label="Archive" size="medium" @click="archive(mail)">
          <RioIcon :icon="{ type: 'svg', path: mdiArchiveArrowDownOutline }" />
        </RioIconButton>
      </template>
    </RioListItem>
  </RioList>
  <RioButton v-if="inbox.length < all.length" variant="text" @click="restore">
    Bring them back
  </RioButton>
  <RioMenu v-model:open="open" :anchor="menu?.anchor" label="Message">
    <RioMenuItem v-if="menu" @click="flag(menu.mail)">
      {{ menu.mail.flagged ? 'Unflag' : 'Flag' }}
    </RioMenuItem>
    <RioMenuItem v-if="menu" @click="archive(menu.mail)">Archive</RioMenuItem>
  </RioMenu>
</template>

<style scoped>
.inbox {
  inline-size: min(360px, 100%);
}
</style>
