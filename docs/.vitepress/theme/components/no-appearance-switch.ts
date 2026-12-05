import { defineComponent } from 'vue';

/**
 * Stands in for VitePress's VPNavAppearance (see config.ts), so the nav bar, its ⋯ menu, and the
 * mobile menu have no light and dark switch: ThemeSheet has it. It renders an empty comment, on
 * the server too, so the nav bar's overflow measures no switch and moves none into the ⋯ menu.
 */
export default defineComponent({
  name: 'NoAppearanceSwitch',
  inheritAttrs: false,
  render: () => null,
});
