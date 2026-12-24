---
layout: home
titleTemplate: Material 3 Expressive for Vue

hero:
  name: Rio
  # TODO: Once React, Svelte, and others are supported, change the Vue 3 wording to one for modern frameworks.
  text: A Material 3 Expressive design system library for Vue 3
  tagline: Provides the complete M3E feature set, from Material 3 Expressive's components and design system to theme generation from a seed color.
  # No `actions`: the hero's links are Rio buttons, in .vitepress/theme/components/HeroActions.vue.

# features:
#   - title: Follows the spec
#     details: Every page keeps the spec, Google's recommendations, and Rio's own decisions apart, with the reason for each decision. Defaults follow the spec.
#   - title: Spring motion
#     details: Corners, widths, and the switch handle move on M3E's springs. An interrupted press reverses from where it is, without a jolt.
#   - title: Themes from one color
#     details: material-color-utilities builds every color role from a source color, as CSS variables that follow light and dark mode.
#   - title: Framework-neutral core
#     details: The logic and the markup live in a framework-agnostic core, and the styles are plain CSS. The Vue components are a thin layer on top.
---

<script setup>
import Showcase from '/demos/home/Showcase.vue';
</script>

<Demo>
  <Showcase />
</Demo>
