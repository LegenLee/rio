<script setup lang="ts">
import { createIcon, iconOf, isIconSource, type IconAlias, type IconProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/icon.css';
import { computed } from 'vue';
import { useIcons, type RioIconValue } from './icons';
import type { ElementAttrs } from '../attrs/attrs';

const { icon, alias, size } = defineProps<
  IconProps & {
    /** The icon, or a name the app's `resolve` turns into one (`createRio`'s `icons`) */
    icon?: RioIconValue | string;
    /** One of the icons the app gave for what Rio's components draw on their own, in its place */
    alias?: IconAlias;
  } & /* @vue-ignore */ ElementAttrs
>();

const icons = useIcons();
const value = computed(() => iconOf(icons?.value, { icon, alias }));
const source = computed(() => (isIconSource(value.value) ? value.value : undefined));
// `satisfies` fails the build if a prop added to IconProps is missing here.
const drawn = createIcon({
  source: () => source.value,
  alias: () => alias,
  props: () => ({ size }) satisfies Record<keyof IconProps, unknown>,
});
</script>

<template>
  <svg v-if="source?.type === 'svg'" v-bind="drawn.parts.root()">
    <path v-bind="drawn.parts.path()" />
  </svg>
  <span v-else-if="source" v-bind="drawn.parts.root()">
    <span v-bind="drawn.parts.glyph()" />
  </span>
  <component :is="value" v-else-if="value" v-bind="drawn.parts.root()" />
</template>
