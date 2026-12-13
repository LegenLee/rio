<script setup lang="ts">
const FOLDERS = ['Inbox', 'Starred', 'Sent'];
</script>

<template>
  <div class="page">
    <nav class="nav" aria-label="Folders">
      <code>surface-container</code>
      <a
        v-for="(folder, i) in FOLDERS"
        :key="folder"
        href="#"
        class="folder"
        :aria-current="i === 0 ? 'page' : undefined"
        @click.prevent
        >{{ folder }}</a
      >
    </nav>
    <section class="content">
      <code>surface</code>
      <p class="heading">Inbox</p>
      <p class="meta">2 unread, in on-surface-variant</p>
      <article class="message">
        <code>surface-container-low</code>
        <p>Lunch on Friday?</p>
      </article>
      <article class="message unread">
        <code>surface-container-highest</code>
        <p>The review is ready</p>
      </article>
      <label class="field">
        <code>outline</code>
        <input placeholder="Reply" />
      </label>
    </section>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-wrap: wrap;
  inline-size: 100%;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
  border-radius: var(--rio-shape-corner-large);
  background: var(--rio-color-surface);
  color: var(--rio-color-on-surface);
}

code {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-small);
  letter-spacing: var(--rio-typescale-label-small-tracking);
}

p {
  margin: 0;
}

.nav {
  display: grid;
  align-content: start;
  gap: 4px;
  flex: 1 1 140px;
  padding: 16px 12px;
  background: var(--rio-color-surface-container);
}

.folder {
  padding: 8px 16px;
  border-radius: var(--rio-shape-corner-full);
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
  text-decoration: none;
}

.folder[aria-current='page'] {
  background: var(--rio-color-secondary-container);
  color: var(--rio-color-on-secondary-container);
}

.content {
  display: grid;
  gap: 8px;
  flex: 3 1 280px;
  padding: 16px;
}

.heading {
  font: var(--rio-typescale-title-large);
  letter-spacing: var(--rio-typescale-title-large-tracking);
}

.meta {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-body-medium);
  letter-spacing: var(--rio-typescale-body-medium-tracking);
}

.message {
  display: grid;
  gap: 4px;
  padding: 12px 16px;
  border-radius: var(--rio-shape-corner-medium);
  background: var(--rio-color-surface-container-low);
}

.message.unread {
  background: var(--rio-color-surface-container-highest);
}

.field {
  display: grid;
  gap: 4px;
}

input {
  padding: 12px 16px;
  border: 1px solid var(--rio-color-outline);
  border-radius: var(--rio-shape-corner-extra-small);
  background: transparent;
  color: inherit;
  font: inherit;
}

input::placeholder {
  color: var(--rio-color-on-surface-variant);
}
</style>
