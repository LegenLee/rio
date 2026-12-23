<script setup>
import { mdiFolderOutline, mdiImageOutline, mdiMusicNoteOutline } from '@mdi/js';
import { RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
</script>

<template>
  <RioList class="list">
    <RioListItem>
      <template #leading><RioIcon :icon="{ type: 'svg', path: mdiMusicNoteOutline }" /></template>
      Music
      <template #trailing>820 MB</template>
    </RioListItem>
    <RioListItem>
      <template #leading><RioIcon :icon="{ type: 'svg', path: mdiFolderOutline }" /></template>
      Documents
      <template #supporting>12 files</template>
      <template #trailing>2 MB</template>
    </RioListItem>
    <RioListItem>
      <template #leading><RioIcon :icon="{ type: 'svg', path: mdiImageOutline }" /></template>
      <template #overline>Shared</template>
      Photos
      <template #supporting>From the trip to the coast</template>
      <template #trailing>1.4 GB</template>
    </RioListItem>
  </RioList>
</template>

<style scoped>
.list {
  inline-size: min(360px, 100%);
}
</style>
