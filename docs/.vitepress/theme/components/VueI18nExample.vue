<script lang="ts">
// The Localization guide's vue-i18n example, set up as the code block above it sets it up in
// `main.js`: vue-i18n with the same messages, and Rio in its language with the same messages for
// Japanese. Keep the two alike. The site is an app of its own, so this installs vue-i18n on it as
// the example first renders, and only the page that shows it loads vue-i18n. Rio's messages go to
// a provider around the example, not to the site's `createRio`.
import { RioLocaleProvider, type PartialMessages } from '@rio-m3e/vue';
import { getCurrentInstance, type App } from 'vue';
import { createI18n, useI18n } from 'vue-i18n';

/** The apps vue-i18n is installed on: one in the browser, one for each page the server renders */
const installed = new WeakSet<App>();

/** Rio's messages in the example's language that Rio has no table for */
const messages: Record<string, PartialMessages> = {
  ja: {
    datePicker: { title: '日付を選択', cancel: 'キャンセル', ok: 'OK' },
  },
};
</script>

<script setup lang="ts">
defineSlots<{
  /** The example, which takes vue-i18n's language */
  default?: () => unknown;
}>();

// The app is already mounted, but what it provides from now on still reaches what renders after.
const app = getCurrentInstance()!.appContext.app;
if (!installed.has(app)) {
  installed.add(app);
  app.use(
    createI18n({
      legacy: false,
      locale: 'en',
      fallbackLocale: 'en',
      messages: {
        en: { departure: 'Departure' },
        ko: { departure: '출발일' },
        ja: { departure: '出発日' },
      },
    }),
  );
}
const { locale } = useI18n();
</script>

<template>
  <RioLocaleProvider :locale="locale" :messages="messages"><slot /></RioLocaleProvider>
</template>
