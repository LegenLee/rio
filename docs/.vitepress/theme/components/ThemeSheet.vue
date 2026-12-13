<script setup lang="ts">
import { mdiPaletteOutline } from '@mdi/js';
import {
  RioButton,
  RioButtonGroup,
  RioIcon,
  RioSelect,
  RioSelectOption,
  RioSideSheet,
  RioSwitch,
} from '@rio-m3e/vue';
import { useData } from 'vitepress';
import { computed, ref, useId, watch } from 'vue';
import { useTexts } from '../i18n';
import { DEFAULT_THEME, docsTheme } from '../rio-theme';

const { isDark } = useData();
const open = ref(false);
const motionLabel = useId();

// The M3 names of the color variants and the motion schemes stay as they are in both languages.
const text = useTexts({
  root: {
    theme: 'Theme',
    sourceColor: 'Source color',
    dark: 'Dark theme',
    variant: 'Color variant',
    motion: 'Motion',
    reset: 'Reset',
  },
  ko: {
    theme: '테마',
    sourceColor: '소스 색',
    dark: '다크 테마',
    variant: '색 변형',
    motion: '모션',
    reset: '초기화',
  },
});

/** The Dark theme switch's state, which leads `isDark` by two frames (see `setDark`) */
const dark = ref(isDark.value);
watch(isDark, (value) => (dark.value = value));

// Changing `isDark` turns every transition off for a moment, and the switch's handle springs only
// when its target's transition runs. So the switch turns first, and `isDark` follows two frames
// later, once the spring is moving.
function setDark(value: boolean) {
  dark.value = value;
  requestAnimationFrame(() => requestAnimationFrame(() => (isDark.value = value)));
}

const isDefault = computed(() =>
  (Object.keys(DEFAULT_THEME) as (keyof typeof DEFAULT_THEME)[]).every(
    (key) => docsTheme[key] === DEFAULT_THEME[key],
  ),
);

function reset() {
  Object.assign(docsTheme, DEFAULT_THEME);
}
</script>

<template>
  <button
    type="button"
    class="theme-button"
    :aria-label="text.theme"
    aria-haspopup="dialog"
    @click="open = true"
  >
    <RioIcon :icon="{ type: 'svg', path: mdiPaletteOutline }" />
  </button>
  <!-- vp-raw keeps VitePress's reset styles off the sheet, as off the demos. -->
  <RioSideSheet v-model:open="open" modal :headline="text.theme" class="vp-raw">
    <div class="fields">
      <label class="row">
        {{ text.sourceColor }}
        <input v-model="docsTheme.sourceColor" type="color" class="swatch" />
      </label>
      <label class="row">
        {{ text.dark }}
        <RioSwitch :model-value="dark" @update:model-value="setDark" />
      </label>
      <RioSelect v-model="docsTheme.variant" :label="text.variant">
        <RioSelectOption value="tonal-spot">Tonal spot</RioSelectOption>
        <RioSelectOption value="neutral">Neutral</RioSelectOption>
        <RioSelectOption value="vibrant">Vibrant</RioSelectOption>
        <RioSelectOption value="expressive">Expressive</RioSelectOption>
      </RioSelect>
      <div class="field">
        <span :id="motionLabel">{{ text.motion }}</span>
        <RioButtonGroup
          v-model="docsTheme.motion"
          variant="connected"
          selection="single"
          required
          :aria-labelledby="motionLabel"
        >
          <RioButton value="expressive">Expressive</RioButton>
          <RioButton value="standard">Standard</RioButton>
        </RioButtonGroup>
      </div>
    </div>
    <template #actions>
      <RioButton variant="outlined" :disabled="isDefault" @click="reset">{{
        text.reset
      }}</RioButton>
    </template>
  </RioSideSheet>
</template>

<style scoped>
/* Match as vitepress link button style */
.theme-button {
  display: flex;
  justify-content: center;
  align-items: center;
  inline-size: 36px;
  block-size: 36px;
  margin-inline-start: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.5s;
  --rio-icon-size: 20px;
}

.theme-button:hover {
  color: var(--vp-c-text-1);
  transition: color 0.25s;
}

.fields {
  display: grid;
  gap: 24px;
  padding-block: 8px;
  color: var(--rio-color-on-surface);
  font: var(--rio-typescale-body-large);
  letter-spacing: var(--rio-typescale-body-large-tracking);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.field {
  display: grid;
  gap: 8px;
}

/* A circle of the chosen color, with a hairline that keeps it apart from a surface of its color */
.swatch {
  box-sizing: border-box;
  inline-size: 40px;
  block-size: 40px;
  padding: 0;
  border: 1px solid var(--rio-color-outline-variant);
  border-radius: 50%;
  background: none;
  cursor: pointer;
  appearance: none;
}

.swatch::-webkit-color-swatch-wrapper {
  padding: 0;
}

.swatch::-webkit-color-swatch {
  border: none;
  border-radius: 50%;
}

.swatch::-moz-color-swatch {
  border: none;
  border-radius: 50%;
}

.swatch:focus-visible {
  outline: var(--rio-state-focus-indicator-thickness) solid var(--rio-color-secondary);
  outline-offset: var(--rio-state-focus-indicator-outer-offset);
}
</style>

<style>
/* After the ⋯ button, clears its negative end margin (12px) instead */
@media (min-width: 48rem) {
  .content-body > .VPNavBarExtra + .theme-button {
    margin-inline-start: 12px;
  }
}
</style>
