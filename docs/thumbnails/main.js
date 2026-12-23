// Draws a scene of scenes/ for capture.mjs: the one `?scene=` names, by its component's id, in
// the `?scheme=` light or dark. Without `?scene=`, it lists the scenes in `window.scenes`.
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { createRio } from '@rio-m3e/vue';
import { createApp, nextTick } from 'vue';
import { icons } from '../.vitepress/theme/icons/mdi';
import './scene.css';

/** The scenes, by their file, as `./scenes/ButtonGroup.vue` */
const modules = import.meta.glob('./scenes/*.vue', { eager: true });
/** A scene's width in CSS pixels, when it doesn't give its own */
const DEFAULT_WIDTH = 280;

/** `ButtonGroup.vue`'s component id, `button-group` */
const idOf = (path) =>
  path
    .replace(/^.*\/|\.vue$/g, '')
    .replace(/(?<!^)[A-Z]/g, (letter) => `-${letter}`)
    .toLowerCase();

// A scene's module may export `width`, the frame's width, a multiple of 8 so the 16:10 frame's
// height is whole, and `height`, the window's height, when it's taller than the frame, so what
// opens below has room: the capture keeps the frame's top.
const scenes = Object.entries(modules).map(([path, module]) => ({
  id: idOf(path),
  width: module.width ?? DEFAULT_WIDTH,
  height: module.height,
  component: module.default,
}));
window.scenes = scenes.map(({ id, width, height }) => ({ id, width, height }));

const params = new URLSearchParams(location.search);
const scene = scenes.find(({ id }) => id === params.get('scene'));
if (scene) {
  createApp(scene.component)
    .use(
      createRio({
        icons,
        locale: 'en',
        // The docs' theme as a page opens (DEFAULT_THEME in rio-theme.ts)
        theme: { sourceColor: '#6750a4', colorScheme: params.get('scheme') ?? 'light' },
      }),
    )
    .mount('#app');
  await nextTick();
  await document.fonts.ready;
  window.ready = true;
}
