<template>
  <!-- The same markup twice: only color-scheme differs. -->
  <div
    v-for="scheme in ['light', 'dark']"
    :key="scheme"
    class="panel"
    :style="{ colorScheme: scheme }"
  >
    <p class="title">color-scheme: {{ scheme }}</p>
    <p class="body">Every role inside takes its {{ scheme }} value.</p>
    <span class="chip">primary-container</span>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  justify-items: start;
  gap: 8px;
  flex: 1 1 240px;
  padding: 16px;
  border: 1px solid var(--rio-color-outline-variant);
  border-radius: var(--rio-shape-corner-large);
  background: var(--rio-color-surface);
  color: var(--rio-color-on-surface);
}

p {
  margin: 0;
}

.title {
  font: var(--rio-typescale-title-medium);
  letter-spacing: var(--rio-typescale-title-medium-tracking);
}

.body {
  color: var(--rio-color-on-surface-variant);
}

.chip {
  padding: 6px 12px;
  border-radius: var(--rio-shape-corner-small);
  background: var(--rio-color-primary-container);
  color: var(--rio-color-on-primary-container);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
}
</style>
