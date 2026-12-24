---
layout: home
titleTemplate: Vue 3용 Material 3 Expressive 라이브러리

hero:
  name: Rio
  # TODO: React, Svelte 등을 지원하면 Vue 3 문구를 현대 프레임워크 문구로 변경 예정.
  text: Vue 3용 Material 3 Expressive 디자인 시스템 라이브러리
  tagline: Material 3 Expressive의 컴포넌트와 디자인 시스템, 시드 색상 기반 테마 생성 등 완성된 M3E 기능을 제공합니다.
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
