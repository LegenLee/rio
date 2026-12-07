<script setup lang="ts">
import { createCardHeader, type CardHeaderProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/card.css';

interface Props extends CardHeaderProps {
  /** The headline's text, as the card's subject. The `headline` slot takes its place. */
  headline?: string;
  /** The subhead's text, as a byline. The `subhead` slot takes its place. */
  subhead?: string;
}

const { headingLevel, headline, subhead } = defineProps<Props>();
const slots = defineSlots<{
  /** A thumbnail before the text, as an avatar or a logo */
  leading?: () => unknown;
  /** The headline, in place of `headline` */
  headline?: () => unknown;
  /** The subhead, in place of `subhead` */
  subhead?: () => unknown;
  /** An element after the text, as an icon button that opens an overflow menu */
  trailing?: () => unknown;
}>();

const header = createCardHeader({
  // `satisfies` fails the build if a prop added to CardHeaderProps is missing here.
  props: () => ({ headingLevel }) satisfies Record<keyof CardHeaderProps, unknown>,
  content: () => ({
    leading: !!slots.leading,
    subhead: !!slots.subhead || !!subhead,
    trailing: !!slots.trailing,
  }),
});
</script>

<template>
  <div v-bind="header.parts.root()">
    <div v-if="header.showsLeading()" v-bind="header.parts.leading()">
      <slot name="leading" />
    </div>
    <div v-bind="header.parts.text()">
      <component :is="header.headlineTag()" v-bind="header.parts.headline()">
        <slot name="headline">{{ headline }}</slot>
      </component>
      <div v-if="header.showsSubhead()" v-bind="header.parts.subhead()">
        <slot name="subhead">{{ subhead }}</slot>
      </div>
    </div>
    <div v-if="header.showsTrailing()" v-bind="header.parts.trailing()">
      <slot name="trailing" />
    </div>
  </div>
</template>
