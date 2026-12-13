<template>
  <figure v-for="nested in ['same', 'less']" :key="nested" class="card" :class="nested">
    <div class="inner" />
    <figcaption>
      {{ nested === 'same' ? 'The same radius inside' : 'The radius less the padding' }}
    </figcaption>
  </figure>
</template>

<style scoped>
.card {
  --padding: 12px;

  display: grid;
  gap: 12px;
  inline-size: 220px;
  margin: 0;
  padding: var(--padding);
  border-radius: var(--rio-shape-corner-extra-large);
  background: var(--rio-color-surface-container-high);
}

.inner {
  block-size: 120px;
  background: var(--rio-color-tertiary-container);
}

.same .inner {
  border-radius: var(--rio-shape-corner-extra-large);
}

/* 28px - 12px: the inner curve runs alongside the outer one */
.less .inner {
  border-radius: calc(var(--rio-shape-corner-extra-large) - var(--padding));
}

figcaption {
  padding-inline: 4px;
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-medium);
  letter-spacing: var(--rio-typescale-label-medium-tracking);
}
</style>
