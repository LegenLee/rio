<script setup lang="ts">
import { RioCard, RioCardHeader, RioCardMedia } from '@rio-m3e/vue';
import { useRouter, withBase } from 'vitepress';
import { computed } from 'vue';
import { useLocalePage } from '../i18n';

const { id, title, page } = defineProps<{
  /**
   * The component's id: its thumbnail's, `public/thumbnails/<id>-light.webp` and `-dark.webp`
   * (see thumbnails/capture.mjs), and its page's, `components/<id>.md`.
   */
  id: string;
  /** The card's title: the page's title */
  title: string;
  /** The page to link instead of the component's, as `intro/customization.md#nested-themes` */
  page?: string;
}>();
defineSlots<{
  /** A short description, in a sentence */
  default?: () => unknown;
}>();

const localePage = useLocalePage();
const router = useRouter();
/** The link, in the page's language */
const href = computed(() => localePage(page ?? `components/${id}.md`));
/** The thumbnails' addresses, by scheme */
const thumbnail = (scheme: 'light' | 'dark') => withBase(`/thumbnails/${id}-${scheme}.webp`);

// The card sits in .vp-raw, whose links VitePress's router leaves to the browser, so it follows
// its link on the page itself, where the router would: a plain left click.
function follow(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.metaKey
  )
    return;
  event.preventDefault();
  void router.go(href.value);
}
</script>

<template>
  <RioCard variant="outlined" :href="href" @click="follow">
    <RioCardMedia>
      <!-- Lazy, so the hidden scheme's image doesn't load -->
      <img
        class="in-light"
        :src="thumbnail('light')"
        alt=""
        width="640"
        height="400"
        loading="lazy"
      />
      <img
        class="in-dark"
        :src="thumbnail('dark')"
        alt=""
        width="640"
        height="400"
        loading="lazy"
      />
    </RioCardMedia>
    <RioCardHeader :headline="title" :heading-level="3">
      <template #subhead><slot /></template>
    </RioCardHeader>
  </RioCard>
</template>

<style scoped>
/* Each scheme's own: VitePress puts `dark` on the root in the dark scheme. */
.dark .in-light,
:root:not(.dark) .in-dark {
  display: none;
}
</style>
