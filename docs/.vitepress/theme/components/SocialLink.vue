<script setup lang="ts">
// Stands in for VitePress's VPSocialLink (see config.ts), with its props, so the social links in
// the nav bar, its ⋯ menu, and the mobile menu are Rio icon buttons, as the Theme button is. The
// icon is VitePress's, through `useIcon`, which also has the build write its CSS.
import { RioIconButton } from '@rio-m3e/vue';
import { useIcon, type DefaultTheme } from 'vitepress';
import { computed, useTemplateRef } from 'vue';

const { icon, link, ariaLabel, target, me } = defineProps<{
  icon: DefaultTheme.SocialLinkIcon;
  link: string;
  ariaLabel?: string;
  target?: string;
  me: boolean;
}>();

// A bare name, as `github`, means `simple-icons:github`. Only named icons are drawn.
const name = computed(() =>
  typeof icon === 'string' && !icon.includes(':') ? `simple-icons:${icon}` : icon,
);
const el = useTemplateRef<HTMLElement>('el');
const iconClass = useIcon(name, el);
const label = computed(() => ariaLabel ?? (typeof icon === 'string' ? icon : link));
const external = computed(() => /^(?:[a-z]+:|\/\/)/i.test(link));
</script>

<template>
  <RioIconButton
    :href="link"
    :label="label"
    variant="standard"
    size="xsmall"
    :target="target ?? (external ? '_blank' : undefined)"
    :rel="me ? 'me noopener' : 'noopener'"
  >
    <span ref="el" :class="iconClass" />
  </RioIconButton>
</template>
