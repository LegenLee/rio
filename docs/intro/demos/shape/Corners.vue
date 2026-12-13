<template>
  <div class="examples">
    <!-- Rounded at the top only, as a filled text field -->
    <div class="field">Top corners only</div>

    <!-- A group stacked in a column: large outside, extra-small between the items -->
    <div class="column">
      <div class="item">First</div>
      <div class="item">Second</div>
      <div class="item">Third</div>
    </div>

    <!-- A pair in a row: the corners follow the writing direction, so they flip right to left -->
    <div class="row">
      <div class="part">Start</div>
      <div class="part">End</div>
    </div>
  </div>
</template>

<style scoped>
.examples {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: 24px;
}

.field,
.item,
.part {
  padding: 16px;
  background: var(--rio-color-surface-container-highest);
  color: var(--rio-color-on-surface);
}

.field {
  inline-size: 180px;
  border-radius: var(--rio-shape-corner-extra-small);
  border-end-start-radius: 0;
  border-end-end-radius: 0;
  box-shadow: inset 0 -1px var(--rio-color-on-surface-variant);
}

.column {
  display: grid;
  gap: 2px;
  inline-size: 160px;
}

.item {
  border-radius: var(--rio-shape-corner-extra-small);
}

.item:first-child {
  border-start-start-radius: var(--rio-shape-corner-large);
  border-start-end-radius: var(--rio-shape-corner-large);
}

.item:last-child {
  border-end-start-radius: var(--rio-shape-corner-large);
  border-end-end-radius: var(--rio-shape-corner-large);
}

.row {
  display: flex;
  gap: 2px;
}

.part {
  border-radius: var(--rio-shape-corner-extra-small);
}

.part:first-child {
  border-start-start-radius: var(--rio-shape-corner-full);
  border-end-start-radius: var(--rio-shape-corner-full);
}

.part:last-child {
  border-start-end-radius: var(--rio-shape-corner-full);
  border-end-end-radius: var(--rio-shape-corner-full);
}
</style>
