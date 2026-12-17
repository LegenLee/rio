<script setup lang="ts">
import {
  appBarTrailingRoom,
  attachAppBar,
  createAppBar,
  type AppBarProps,
  type OverflowMessages,
} from '@rio-m3e/core';
import '@rio-m3e/styles/app-bar.css';
import OverflowMenu from '../overflow/OverflowMenu.vue';
import { useOverflowHost } from '../overflow/overflow';
import { provide, ref, useTemplateRef } from 'vue';
import { appBarKey } from './context';
import { useAttached } from '../attach/attach';

interface Props extends AppBarProps {
  /** The headline's text. The `headline` slot takes its place, as for a logo. */
  headline?: string;
  /** The subtitle's text. The `subtitle` slot takes its place. */
  subtitle?: string;
  /**
   * The element whose scrolling fills the bar, and moves it. Defaults to the document's, in the
   * window, or in the body where the body scrolls itself.
   */
  scrollTarget?: HTMLElement | null;
  /**
   * A language tag, for the "More options" button's name. Without it, the one provided, or the
   * page's.
   */
  locale?: string;
  /** Replaces the "More options" button's name. */
  messages?: Partial<OverflowMessages>;
}

// No defaults here: core fills them in. `scrolled` stays undefined when absent, which means the
// scroll target decides.
const {
  variant,
  align,
  headingLevel,
  scrolled = undefined,
  scrollBehavior,
  overflow,
  maxItems,
  headline,
  subtitle,
  scrollTarget,
  locale,
  messages,
} = defineProps<Props>();
const slots = defineSlots<{
  /** A leading button, such as Back or a menu */
  leading?: () => unknown;
  /**
   * The headline, in place of `headline`, as an image or a logo. A collapsing bar renders it again
   * beside the buttons, as a copy hidden from assistive technology and out of reach: `copy` tells
   * the two apart, so the copy can leave out ids.
   */
  headline?: (props: { copy: boolean }) => unknown;
  /** The subtitle, in place of `subtitle` */
  subtitle?: () => unknown;
  /**
   * Trailing buttons, up to two, or an avatar. With `overflow`, the buttons that don't fit go into
   * a menu, last first.
   */
  trailing?: () => unknown;
  /** A search app bar's search, a `RioSearch`, in place of the headline and subtitle */
  search?: () => unknown;
  /** The "More options" button's icon, in place of the one the app registered (`more`) */
  'more-icon'?: () => unknown;
}>();

const targetScrolled = ref(false);
// Tooltips inside show below their elements.
provide(appBarKey, true);

const bar = createAppBar({
  // `satisfies` fails the build if a prop added to AppBarProps is missing here.
  props: () =>
    ({
      variant,
      align,
      headingLevel,
      scrolled,
      scrollBehavior,
      overflow,
      maxItems,
    }) satisfies Record<keyof AppBarProps, unknown>,
  content: () => ({
    leading: !!slots.leading,
    headline: !!slots.headline || !!headline,
    subtitle: !!slots.subtitle || !!subtitle,
    trailing: !!slots.trailing,
    search: !!slots.search,
  }),
  scrolled: () => targetScrolled.value,
  overflowing: () => more.overflowing(),
});

const root = useTemplateRef<HTMLElement>('root');
useAttached(
  root,
  (element) =>
    attachAppBar(element, {
      target: () => scrollTarget ?? undefined,
      onScrolledChange: (next) => (targetScrolled.value = next),
      scrollBehavior: bar.scrollBehavior,
    }),
  {
    // The variant, the scroll behavior, or the scroll target may have changed, and with them how
    // the bar moves: a new scroll target, as a prop, renders it again too.
    afterRender: (dom) => dom.update(),
  },
);
// The trailing buttons that don't fit go into a menu, in the room the bar leaves them.
const more = useOverflowHost({
  overflow: bar.overflow,
  container: useTemplateRef('trailing'),
  room: () => (root.value ? appBarTrailingRoom(root.value) : Infinity),
});
</script>

<template>
  <header ref="root" v-bind="bar.parts.root()">
    <div v-if="bar.showsLeading()" v-bind="bar.parts.leading()">
      <slot name="leading" />
    </div>
    <div v-if="bar.showsCollapsedHeadline()" v-bind="bar.parts.collapsedHeadline()">
      <slot name="headline" :copy="true">{{ headline }}</slot>
    </div>
    <div v-if="bar.showsText()" v-bind="bar.parts.text()">
      <component :is="bar.headlineTag()" v-if="bar.showsHeadline()" v-bind="bar.parts.headline()">
        <slot name="headline" :copy="false">{{ headline }}</slot>
      </component>
      <p v-if="bar.showsSubtitle()" v-bind="bar.parts.subtitle()">
        <slot name="subtitle">{{ subtitle }}</slot>
      </p>
    </div>
    <div v-if="bar.showsSearch()" v-bind="bar.parts.search()">
      <slot name="search" />
    </div>
    <div v-if="bar.showsTrailing()" ref="trailing" v-bind="bar.parts.trailing()">
      <slot name="trailing" />
      <OverflowMenu v-if="more.enabled()" :host="more" :locale="locale" :messages="messages">
        <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
      </OverflowMenu>
    </div>
  </header>
</template>
