<script setup lang="ts">
// A navigation bar's or rail's item, as both render it: the `<li>`, the link or the button, the
// active indicator, the icon with its badge, and the label. Not exported.
import { mergePartAttrs, type DestinationItemApi } from '@rio-m3e/core';
import { useAttrs, useTemplateRef } from 'vue';
import Badge from '../badge/Badge.vue';
import { useRipple } from '../ripple/ripple';
import { useRestAttrs } from '../attrs/attrs';

// `class` and `style` go to the `<li>`; every other attribute and listener goes to the action.
defineOptions({ inheritAttrs: false });

defineProps<{
  item: DestinationItemApi;
  label: string;
  /** The language the badge's count is written in */
  locale: string;
}>();
defineSlots<{
  default?: () => unknown;
  'active-icon'?: () => unknown;
  /** After the content, in the action: the rail's label under the icon */
  after?: () => unknown;
}>();

const attrs = useAttrs();
const rest = useRestAttrs();

useRipple(useTemplateRef<HTMLElement>('action'), useTemplateRef<HTMLElement>('state'));
</script>

<template>
  <li v-bind="item.parts.root()" :class="attrs.class" :style="attrs.style">
    <component
      :is="item.isLink() ? 'a' : 'button'"
      ref="action"
      v-bind="mergePartAttrs(rest, item.parts.action())"
      @click="item.handleClick"
    >
      <span v-bind="item.parts.content()">
        <span v-bind="item.parts.indicator()" />
        <span ref="state" v-bind="item.parts.state()" />
        <span v-bind="item.parts.icon()">
          <Badge v-if="item.showsBadge()" v-bind="item.badgeProps()" :locale>
            <slot v-if="item.showsActiveIcon()" name="active-icon" />
            <slot v-else />
          </Badge>
          <template v-else>
            <slot v-if="item.showsActiveIcon()" name="active-icon" />
            <slot v-else />
          </template>
        </span>
        <span v-bind="item.parts.label()">{{ label }}</span>
      </span>
      <slot name="after" />
    </component>
  </li>
</template>
