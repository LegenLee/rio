<script setup>
import { mdiDeleteOutline, mdiDotsVertical, mdiHeart, mdiHeartOutline } from '@mdi/js';
import {
  RioButton,
  RioCard,
  RioCardHeader,
  RioIcon,
  RioIconButton,
  RioMenu,
  RioMenuItem,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const favorite = ref(false);
const removed = ref(false);
const revealed = ref();
const reset = () => {
  favorite.value = false;
  removed.value = false;
  revealed.value = undefined;
};

// The same actions in a menu, for those who can't swipe
const favoriteMenu = ref(false);
const removeMenu = ref(false);
const anchor = ref();
const openMenu = (menu, event) => {
  anchor.value = event.currentTarget;
  if (menu === 'favorite') favoriteMenu.value = true;
  else removeMenu.value = true;
};
</script>

<template>
  <div class="cards">
    <!-- Swiped toward the end, it reveals its action. -->
    <RioCard v-model:revealed="revealed" variant="outlined" mouse-swipe>
      <RioCardHeader headline="Swipe right" :subhead="favorite ? 'In your favorites' : 'Saved'">
        <template #trailing>
          <RioIconButton
            label="More options"
            variant="standard"
            aria-haspopup="menu"
            @click="openMenu('favorite', $event)"
          >
            <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
          </RioIconButton>
        </template>
      </RioCardHeader>
      <template #swipe-start>
        <RioIconButton v-model="favorite" label="Favorite" toggle variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiHeartOutline }" />
          <template #selected-icon>
            <RioIcon :icon="{ type: 'svg', path: mdiHeart }" />
          </template>
        </RioIconButton>
      </template>
    </RioCard>

    <!-- Swiped toward the start, it goes away. The icon only shows what the swipe does. -->
    <RioCard
      v-if="!removed"
      variant="outlined"
      swipe="dismiss"
      mouse-swipe
      @dismiss="removed = true"
    >
      <RioCardHeader headline="Swipe left" subhead="To remove it">
        <template #trailing>
          <RioIconButton
            label="More options"
            variant="standard"
            aria-haspopup="menu"
            @click="openMenu('remove', $event)"
          >
            <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
          </RioIconButton>
        </template>
      </RioCardHeader>
      <template #swipe-end>
        <RioIcon :icon="{ type: 'svg', path: mdiDeleteOutline }" />
      </template>
    </RioCard>
  </div>
  <RioButton variant="text" @click="reset">Reset</RioButton>

  <RioMenu v-model:open="favoriteMenu" :anchor="anchor" label="Card">
    <RioMenuItem @click="favorite = !favorite">
      {{ favorite ? 'Remove from favorites' : 'Add to favorites' }}
    </RioMenuItem>
  </RioMenu>
  <RioMenu v-model:open="removeMenu" :anchor="anchor" label="Card">
    <RioMenuItem @click="removed = true">Remove</RioMenuItem>
  </RioMenu>
</template>

<style scoped>
.cards {
  /* A swiped card moves past the edge. */
  overflow-x: clip;
  display: grid;
  gap: 8px;
  inline-size: min(320px, 100%);
}
</style>
