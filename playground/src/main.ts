// Rio doesn't load fonts itself; apps load Roboto. The playground is such an app.
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/state-layer.css';
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';
import { icons } from '../../docs/.vitepress/theme/icons/mdi';
import { theme } from './theme';

createApp(App)
  .use(createRio({ theme, icons, reset: true, utilities: true }))
  .mount('#app');
