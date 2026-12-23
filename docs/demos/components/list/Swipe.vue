<script setup>
import { mdiArchiveArrowDownOutline, mdiDotsVertical, mdiFlag, mdiFlagOutline } from '@mdi/js';
import {
  RioButton,
  RioIcon,
  RioIconButton,
  RioList,
  RioListItem,
  RioMenu,
  RioMenuItem,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const allMails = () => [
  { from: 'Ana', subject: 'Photos from the trip', flagged: false, revealed: undefined },
  { from: 'Book club', subject: 'The pick for next month', flagged: true, revealed: undefined },
  { from: 'Kofi', subject: 'Lunch on Friday?', flagged: false, revealed: undefined },
];
const mails = ref(allMails());
const archive = (mail) => {
  mails.value = mails.value.filter((each) => each !== mail);
};
const flag = (mail) => {
  mail.flagged = !mail.flagged;
  // The mail stays, so its actions close.
  mail.revealed = undefined;
};
const reset = () => {
  mails.value = allMails();
};

// The same actions in a menu, for those who can't swipe
const open = ref(false);
const anchor = ref();
const current = ref();
const openMenu = (mail, event) => {
  current.value = mail;
  anchor.value = event.currentTarget;
  open.value = true;
};
</script>

<template>
  <RioList mouse-swipe class="list">
    <RioListItem
      v-for="mail in mails"
      :key="mail.from"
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
      <!-- The outermost action last: swiped on past the actions, the mail is archived. -->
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
  <RioButton variant="text" @click="reset">Reset</RioButton>

  <RioMenu v-model:open="open" :anchor="anchor" label="Message">
    <RioMenuItem @click="flag(current)">{{ current?.flagged ? 'Unflag' : 'Flag' }}</RioMenuItem>
    <RioMenuItem @click="archive(current)">Archive</RioMenuItem>
  </RioMenu>
</template>

<style scoped>
.list {
  /* A swiped item moves past the edge. */
  overflow-x: clip;
  inline-size: min(360px, 100%);
}
</style>
