<template>
  <a class="card" href="#" @click.prevent>
    <span class="title">Weekend trip</span>
    <span class="text"
      >Rests at level 1, rises to 2 under the pointer, and settles back as it's pressed.</span
    >
  </a>
</template>

<style scoped>
.card {
  display: grid;
  gap: 4px;
  max-inline-size: 320px;
  padding: 16px;
  border-radius: var(--rio-shape-corner-medium);
  background: var(--rio-color-surface-container-low);
  box-shadow: var(--rio-elevation-level1);
  color: var(--rio-color-on-surface);
  text-decoration: none;
  transition: box-shadow var(--rio-motion-fast-effects);
}

/* Only where there is a pointer that hovers: a touch leaves no hover behind */
@media (hover: hover) {
  .card:hover {
    box-shadow: var(--rio-elevation-level2);
  }
}

.card:active {
  box-shadow: var(--rio-elevation-level1);
}

.card:focus-visible {
  outline: var(--rio-state-focus-indicator-thickness) solid var(--rio-color-secondary);
  outline-offset: var(--rio-state-focus-indicator-outer-offset);
}

.title {
  font: var(--rio-typescale-title-medium);
  letter-spacing: var(--rio-typescale-title-medium-tracking);
}

.text {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-body-medium);
  letter-spacing: var(--rio-typescale-body-medium-tracking);
}
</style>
