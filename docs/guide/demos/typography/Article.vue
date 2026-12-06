<template>
  <article class="post">
    <p class="kicker">Release notes</p>
    <h2 class="title">Chips and the side sheet</h2>
    <p class="byline">December 4, 2026</p>
    <h3 class="section">What's new</h3>
    <p class="body">
      Chips filter, suggest, and hold what someone typed. The side sheet sits beside the page, or
      over it on a phone.
    </p>
  </article>
</template>

<style scoped>
.post {
  display: grid;
  gap: 4px;
  max-inline-size: 560px;
  color: var(--rio-color-on-surface);
}

/* The tags say where each part sits in the document; the classes set how it looks. */
.post > * {
  margin: 0;
}

.kicker {
  color: var(--rio-color-primary);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
}

.title {
  font: var(--rio-typescale-headline-small);
  letter-spacing: var(--rio-typescale-headline-small-tracking);
}

.byline {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-body-small);
  letter-spacing: var(--rio-typescale-body-small-tracking);
}

.section {
  margin-block-start: 16px;
  font: var(--rio-typescale-title-medium);
  letter-spacing: var(--rio-typescale-title-medium-tracking);
}

.body {
  font: var(--rio-typescale-body-large);
  letter-spacing: var(--rio-typescale-body-large-tracking);
}
</style>
