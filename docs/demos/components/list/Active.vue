<script setup>
import { mdiEmail, mdiEmailOutline } from '@mdi/js';
import { RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const mails = [
  { id: 1, from: 'Ada', subject: 'Lunch on Friday?', body: 'The noodle place opens at noon.' },
  { id: 2, from: 'Alan', subject: 'Photos from the trip', body: 'I put them all in one album.' },
  { id: 3, from: 'Grace', subject: 'Book club', body: 'We read the first three chapters.' },
];
const openId = ref(2);
const open = computed(() => mails.find((mail) => mail.id === openId.value));
</script>

<template>
  <div class="panes">
    <RioList>
      <RioListItem
        v-for="mail in mails"
        :key="mail.id"
        :active="mail.id === openId"
        @click="openId = mail.id"
      >
        <!-- Filled while it is open, so that more than the color tells it -->
        <template #leading="{ selected }">
          <RioIcon :icon="{ type: 'svg', path: selected ? mdiEmail : mdiEmailOutline }" />
        </template>
        {{ mail.from }}
        <template #supporting>{{ mail.subject }}</template>
      </RioListItem>
    </RioList>
    <article class="details">
      <h3>{{ open.subject }}</h3>
      <p>{{ open.body }}</p>
    </article>
  </div>
</template>

<style scoped>
/* Without the room for both side by side, the details go under the list, still in view. */
.panes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  gap: 16px;
  inline-size: 100%;
}

.details {
  padding: 16px;
  border-radius: var(--rio-shape-corner-large);
  background: var(--rio-color-surface-container);
}

.details h3 {
  margin: 0 0 8px;
  font: var(--rio-typescale-title-medium);
  letter-spacing: var(--rio-typescale-title-medium-tracking);
}

.details p {
  margin: 0;
  font: var(--rio-typescale-body-medium);
  letter-spacing: var(--rio-typescale-body-medium-tracking);
}
</style>
