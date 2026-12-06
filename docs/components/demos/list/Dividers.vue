<script setup lang="ts">
import { mdiAccountCircleOutline, mdiCogOutline, mdiInformationOutline } from '@mdi/js';
import { RioIcon, RioList, RioListItem } from '@rio-m3e/vue';

const MESSAGES = [
  { from: 'Ali Connors', subject: 'Brunch this weekend?' },
  { from: 'Sandra Adams', subject: 'Summer BBQ' },
  { from: 'Trevor Hansen', subject: 'Oui oui' },
];
</script>

<template>
  <!-- 'text' dividers line up with the text after the avatars, a full one ends the group, and
       an inset one, as the list's measurements give it, follows Settings. -->
  <RioList style="inline-size: 360px">
    <RioListItem
      v-for="(message, index) in MESSAGES"
      :key="message.from"
      :divider="index < MESSAGES.length - 1 ? 'text' : 'full'"
    >
      <template #leading>
        <RioIcon :icon="{ type: 'svg', path: mdiAccountCircleOutline }" />
      </template>
      {{ message.from }}
      <template #supporting>{{ message.subject }}</template>
    </RioListItem>
    <RioListItem divider="inset">
      <template #leading>
        <RioIcon :icon="{ type: 'svg', path: mdiCogOutline }" />
      </template>
      Settings
    </RioListItem>
    <RioListItem>
      <template #leading>
        <RioIcon :icon="{ type: 'svg', path: mdiInformationOutline }" />
      </template>
      About
    </RioListItem>
  </RioList>
</template>
