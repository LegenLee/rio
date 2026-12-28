<script setup lang="ts">
// Each case of the bottom sheet's heights, opening, and closing, with what its root renders shown
// under it: `data-detent`, the height it is at, and `data-full`, at the top of its room.
import { mdiChevronDown, mdiMusicNote } from '@mdi/js';
import {
  RioBottomSheet,
  RioButton,
  RioIcon,
  RioIconButton,
  RioList,
  RioListItem,
  RioSwitch,
  type BottomSheetDetent,
} from '@rio-m3e/vue';
import { onBeforeUnmount, onMounted, reactive, useTemplateRef } from 'vue';

/** The standard sheets, each in a column of its own */
const standard = reactive({
  full: { open: false },
  short: { open: false },
  previewOnly: { open: false },
  noHandle: { open: false },
  bar: { open: false },
  switching: { open: false, modal: false, detent: undefined as BottomSheetDetent | undefined },
});

/** The modal sheets, over the window */
const modal = reactive({
  short: { open: false },
  tall: { open: false },
  headline: { open: false },
  noHandle: { open: false },
  refusing: { open: false, allow: false, asked: 0 },
});

const DETENTS: BottomSheetDetent[] = ['preview', 'partial', 'expanded'];
const TRACKS = Array.from({ length: 20 }, (_, index) => `Track ${index + 1}`);
const APPS = ['Email', 'Messages', 'Copy link', 'Print'];
const ALL_APPS = Array.from({ length: 30 }, (_, index) => `App ${index + 1}`);

const askToClose = (next: boolean) => {
  modal.refusing.asked++;
  if (next || modal.refusing.allow) modal.refusing.open = next;
};

/** What each case's sheet renders on its root, by the case's `data-case` */
const rendered = reactive<Record<string, string>>({});
const shown = (key: string) => rendered[key] ?? '';
const cases = useTemplateRef<HTMLElement>('cases');
const read = () => {
  for (const figure of cases.value?.querySelectorAll<HTMLElement>('[data-case]') ?? []) {
    const root = figure.querySelector<HTMLElement>('.rio-bottom-sheet');
    const full = root?.dataset.full === '' ? ' · full height' : '';
    rendered[figure.dataset.case!] = root ? `detent: ${root.dataset.detent}${full}` : '';
  }
};
const observer = new MutationObserver(read);
onMounted(() => {
  read();
  observer.observe(cases.value!, {
    subtree: true,
    childList: true,
    attributeFilter: ['data-detent', 'data-full', 'open'],
  });
});
onBeforeUnmount(() => observer.disconnect());
</script>

<template>
  <div ref="cases" class="cases">
    <h2 class="typography-title-large">Standard bottom sheets</h2>
    <div class="grid">
      <figure data-case="standard.full">
        <figcaption class="typography-body-medium">
          <strong>Preview, expanded, full height</strong>
          A 96px preview with a headline. Its tracks fill the column, so expanded it reaches the
          top: the handle gives way to the collapse button. Tab into it to raise it; Tab out to
          lower it again.
        </figcaption>
        <div class="column">
          <div class="main"><p>The page's content</p></div>
          <RioBottomSheet
            v-model:open="standard.full.open"
            headline="Harbor Lights"
            :preview-height="96"
          >
            <RioList>
              <RioListItem v-for="track in TRACKS" :key="track" @click="() => {}">
                <template #leading
                  ><RioIcon :icon="{ type: 'svg', path: mdiMusicNote }"
                /></template>
                {{ track }}
              </RioListItem>
            </RioList>
            <div class="actions">
              <RioButton variant="tonal" @click="standard.full.open = false">Stop</RioButton>
            </div>
          </RioBottomSheet>
        </div>
        <div class="state">
          <RioButton variant="tonal" @click="standard.full.open = !standard.full.open">
            {{ standard.full.open ? 'Close' : 'Open' }}
          </RioButton>
          <code>open: {{ standard.full.open }} · {{ shown('standard.full') }}</code>
        </div>
      </figure>

      <figure data-case="standard.short">
        <figcaption class="typography-body-medium">
          <strong>Expanded short of the top</strong>
          The default 56px preview, the handle's row. Its content is shorter than the column, so
          expanded it stops below the top, with its handle.
        </figcaption>
        <div class="column">
          <div class="main"><p>The page's content</p></div>
          <RioBottomSheet v-model:open="standard.short.open" label="Now playing">
            <p class="text">Harbor Lights, track 3</p>
            <p class="text">Next: track 4</p>
            <div class="actions">
              <RioButton variant="tonal" @click="standard.short.open = false">Stop</RioButton>
            </div>
          </RioBottomSheet>
        </div>
        <div class="state">
          <RioButton variant="tonal" @click="standard.short.open = !standard.short.open">
            {{ standard.short.open ? 'Close' : 'Open' }}
          </RioButton>
          <code>open: {{ standard.short.open }} · {{ shown('standard.short') }}</code>
        </div>
      </figure>

      <figure data-case="standard.previewOnly">
        <figcaption class="typography-body-medium">
          <strong>No more than its preview</strong>
          A 200px preview over less content than that: the sheet has only its expanded height, and
          its handle is disabled.
        </figcaption>
        <div class="column">
          <div class="main"><p>The page's content</p></div>
          <RioBottomSheet
            v-model:open="standard.previewOnly.open"
            label="Status"
            :preview-height="200"
          >
            <p class="text">Synced a minute ago.</p>
          </RioBottomSheet>
        </div>
        <div class="state">
          <RioButton
            variant="tonal"
            @click="standard.previewOnly.open = !standard.previewOnly.open"
          >
            {{ standard.previewOnly.open ? 'Close' : 'Open' }}
          </RioButton>
          <code>open: {{ standard.previewOnly.open }} · {{ shown('standard.previewOnly') }}</code>
        </div>
      </figure>

      <figure data-case="standard.noHandle">
        <figcaption class="typography-body-medium">
          <strong>Without the drag handle</strong>
          <code>:drag-handle="false"</code>: it opens expanded, however tall, and has only that
          height.
        </figcaption>
        <div class="column">
          <div class="main"><p>The page's content</p></div>
          <RioBottomSheet
            v-model:open="standard.noHandle.open"
            headline="Queue"
            :drag-handle="false"
          >
            <RioList>
              <RioListItem v-for="track in TRACKS" :key="track">{{ track }}</RioListItem>
            </RioList>
          </RioBottomSheet>
        </div>
        <div class="state">
          <RioButton variant="tonal" @click="standard.noHandle.open = !standard.noHandle.open">
            {{ standard.noHandle.open ? 'Close' : 'Open' }}
          </RioButton>
          <code>open: {{ standard.noHandle.open }} · {{ shown('standard.noHandle') }}</code>
        </div>
      </figure>

      <figure data-case="standard.bar">
        <figcaption class="typography-body-medium">
          <strong>The app's own bar</strong>
          The <code>bar</code> slot in place of the headline's row. At full height it shows its own
          collapse button, from <code>collapsible</code> and <code>collapse</code>.
        </figcaption>
        <div class="column">
          <div class="main"><p>The page's content</p></div>
          <RioBottomSheet v-model:open="standard.bar.open" label="Directions" :preview-height="96">
            <template #bar="{ fullHeight, collapsible, collapse }">
              <div class="bar">
                <RioIconButton
                  v-if="collapsible"
                  label="Collapse"
                  variant="standard"
                  @click="collapse"
                >
                  <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
                </RioIconButton>
                <strong>Directions</strong>
                <code>fullHeight: {{ fullHeight }}</code>
              </div>
            </template>
            <RioList>
              <RioListItem v-for="track in TRACKS" :key="track"
                >Step {{ track.slice(6) }}</RioListItem
              >
            </RioList>
          </RioBottomSheet>
        </div>
        <div class="state">
          <RioButton variant="tonal" @click="standard.bar.open = !standard.bar.open">
            {{ standard.bar.open ? 'Close' : 'Open' }}
          </RioButton>
          <code>open: {{ standard.bar.open }} · {{ shown('standard.bar') }}</code>
        </div>
      </figure>

      <figure data-case="standard.switching">
        <figcaption class="typography-body-medium">
          <strong>Turned modal while open, its height bound</strong>
          Switch <code>modal</code> with the sheet open: it moves to the top layer and back, still
          open, at its height, a preview becoming partly expanded. Closed, it opens again where it
          was left. Set <code>detent</code> to the other variant's height: the console warns, and
          the sheet sets it to its lower one once open.
        </figcaption>
        <div class="column">
          <div class="main"><p>The page's content</p></div>
          <RioBottomSheet
            v-model:open="standard.switching.open"
            headline="Harbor Lights"
            :preview-height="96"
            v-model:detent="standard.switching.detent"
            :modal="standard.switching.modal"
          >
            <RioList>
              <RioListItem v-for="track in TRACKS" :key="track" @click="() => {}">
                {{ track }}
              </RioListItem>
            </RioList>
            <div class="actions">
              <label class="switch"><RioSwitch v-model="standard.switching.modal" /> Modal</label>
              <RioButton variant="tonal" @click="standard.switching.open = false">Stop</RioButton>
            </div>
          </RioBottomSheet>
        </div>
        <div class="state">
          <RioButton variant="tonal" @click="standard.switching.open = !standard.switching.open">
            {{ standard.switching.open ? 'Close' : 'Open' }}
          </RioButton>
          <label class="switch"><RioSwitch v-model="standard.switching.modal" /> Modal</label>
          <RioButton
            v-for="each in DETENTS"
            :key="each"
            variant="text"
            @click="standard.switching.detent = each"
          >
            {{ each }}
          </RioButton>
          <code>
            open: {{ standard.switching.open }} · model: {{ standard.switching.detent ?? 'none' }} ·
            {{ shown('standard.switching') }}
          </code>
        </div>
      </figure>
    </div>

    <h2 class="typography-title-large">Modal bottom sheets</h2>
    <div class="grid">
      <figure data-case="modal.short">
        <figcaption class="typography-body-medium">
          <strong>Shorter than half the window</strong>
          It opens expanded, and has only that height. The handle closes it.
        </figcaption>
        <div class="state">
          <RioButton variant="tonal" @click="modal.short.open = true">Share</RioButton>
          <code>open: {{ modal.short.open }} · {{ shown('modal.short') }}</code>
        </div>
        <RioBottomSheet v-model:open="modal.short.open" modal label="Share">
          <RioList>
            <RioListItem v-for="app in APPS" :key="app" @click="modal.short.open = false">
              {{ app }}
            </RioListItem>
          </RioList>
        </RioBottomSheet>
      </figure>

      <figure data-case="modal.tall">
        <figcaption class="typography-body-medium">
          <strong>Taller than half the window</strong>
          It opens partly expanded. The handle, a scroll down, or Tab into its items expands it; the
          handle then closes it, and only a drag brings it back down.
        </figcaption>
        <div class="state">
          <RioButton variant="tonal" @click="modal.tall.open = true">All apps</RioButton>
          <code>open: {{ modal.tall.open }} · {{ shown('modal.tall') }}</code>
        </div>
        <RioBottomSheet v-model:open="modal.tall.open" modal label="All apps">
          <RioList>
            <RioListItem v-for="app in ALL_APPS" :key="app" @click="modal.tall.open = false">
              {{ app }}
            </RioListItem>
          </RioList>
        </RioBottomSheet>
      </figure>

      <figure data-case="modal.headline">
        <figcaption class="typography-body-medium">
          <strong>With a headline</strong>
          Taller than half the window, with its headline's row under the handle, which drags it too.
        </figcaption>
        <div class="state">
          <RioButton variant="tonal" @click="modal.headline.open = true">Queue</RioButton>
          <code>open: {{ modal.headline.open }} · {{ shown('modal.headline') }}</code>
        </div>
        <RioBottomSheet v-model:open="modal.headline.open" modal headline="Queue">
          <RioList>
            <RioListItem v-for="track in TRACKS" :key="track">{{ track }}</RioListItem>
          </RioList>
          <div class="actions">
            <RioButton variant="tonal" @click="modal.headline.open = false">Done</RioButton>
          </div>
        </RioBottomSheet>
      </figure>

      <figure data-case="modal.noHandle">
        <figcaption class="typography-body-medium">
          <strong>Without the drag handle</strong>
          Taller than half the window, it opens expanded, with only that height. Escape, the scrim,
          or a touch swipe down on its content closes it.
        </figcaption>
        <div class="state">
          <RioButton variant="tonal" @click="modal.noHandle.open = true">All apps</RioButton>
          <code>open: {{ modal.noHandle.open }} · {{ shown('modal.noHandle') }}</code>
        </div>
        <RioBottomSheet
          v-model:open="modal.noHandle.open"
          modal
          label="All apps"
          :drag-handle="false"
        >
          <RioList>
            <RioListItem v-for="app in ALL_APPS" :key="app" @click="modal.noHandle.open = false">
              {{ app }}
            </RioListItem>
          </RioList>
        </RioBottomSheet>
      </figure>

      <figure data-case="modal.refusing">
        <figcaption class="typography-body-medium">
          <strong>Closing turned down</strong>
          <code>:open</code> with an <code>@update:open</code> that keeps it open unless allowed:
          dragged down, it goes back to its height.
        </figcaption>
        <div class="state">
          <RioButton variant="tonal" @click="modal.refusing.open = true">Unsaved draft</RioButton>
          <label class="switch"><RioSwitch v-model="modal.refusing.allow" /> Allow closing</label>
          <code
            >open: {{ modal.refusing.open }} · {{ shown('modal.refusing') }} · asked:
            {{ modal.refusing.asked }}</code
          >
        </div>
        <RioBottomSheet
          :open="modal.refusing.open"
          modal
          headline="Unsaved draft"
          @update:open="askToClose"
        >
          <RioList>
            <RioListItem v-for="track in TRACKS" :key="track"
              >Line {{ track.slice(6) }}</RioListItem
            >
          </RioList>
          <div class="actions">
            <label class="switch"><RioSwitch v-model="modal.refusing.allow" /> Allow closing</label>
            <RioButton variant="tonal" @click="modal.refusing.open = false">Discard</RioButton>
          </div>
        </RioBottomSheet>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.cases {
  display: grid;
  gap: 16px;
}

h2 {
  margin: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

figure {
  display: grid;
  align-content: start;
  gap: 8px;
  margin: 0;
}

figcaption {
  color: var(--rio-color-on-surface-variant);
}

figcaption strong {
  display: block;
  margin-block-end: 4px;
  color: var(--rio-color-on-surface);
}

/* An app's column: the main area scrolls and makes room for the sheet's preview. */
.column {
  display: flex;
  flex-direction: column;
  block-size: 420px;
  overflow: clip;
  border: 1px solid var(--rio-color-outline-variant);
}

.main {
  flex: 1;
  min-block-size: 0;
  overflow: auto;
  padding-inline: 16px;
}

.state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 8px 16px 16px;
}

.switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.text {
  margin: 8px 16px;
}

.bar {
  display: flex;
  align-items: center;
  gap: 12px;
  block-size: 48px;
  padding-inline: 4px 16px;
}
</style>
