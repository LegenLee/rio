<!--
  The attributes and listeners an app gives a component, which it passes on to an element of its
  own, under `strictTemplates`: every component that renders one takes the global attributes, ARIA,
  and the listeners apps reach for, as the components' pages show them. `tsconfig.json` checks it
  against the sources, and `tsconfig.dist.json` against the built declarations an app installs.
-->
<script setup lang="ts">
import {
  RioAppBar,
  RioBadge,
  RioBaselineAssistChip,
  RioBaselineFilterChip,
  RioBaselineInputChip,
  RioBaselineSuggestionChip,
  RioBaselineTextField,
  RioBottomSheet,
  RioButton,
  RioButtonGroup,
  RioCard,
  RioCardActions,
  RioCardContent,
  RioCardHeader,
  RioCardMedia,
  RioCarousel,
  RioCarouselItem,
  RioCheckbox,
  RioChipSet,
  RioCircularProgress,
  RioDatePicker,
  RioDatePickerDialog,
  RioDateRangePickerDialog,
  RioDialog,
  RioDivider,
  RioFab,
  RioFabMenu,
  RioFabMenuItem,
  RioFilterChip,
  RioIcon,
  RioIconButton,
  RioInputChip,
  RioLinearProgress,
  RioList,
  RioListItem,
  RioLoadingIndicator,
  RioLocaleProvider,
  RioMenu,
  RioMenuDivider,
  RioMenuGroup,
  RioMenuItem,
  RioNavigationBar,
  RioNavigationBarItem,
  RioNavigationRail,
  RioNavigationRailItem,
  RioNavigationRailSection,
  RioOverflowItem,
  RioRadio,
  RioRadioGroup,
  RioRangeSlider,
  RioScrollField,
  RioSearch,
  RioSelect,
  RioSelectOption,
  RioSideSheet,
  RioSlider,
  RioSnackbar,
  RioSnackbarHost,
  RioSplitButton,
  RioSubMenu,
  RioSwitch,
  RioTab,
  RioTabGroup,
  RioTabPanel,
  RioTabPanels,
  RioTabs,
  RioTextField,
  RioThemeProvider,
  RioTimeInput,
  RioTimePickerDialog,
  RioTimeScroll,
  RioToolbar,
  RioTooltip,
} from '@rio-m3e/vue';

const onFocus = (event: FocusEvent) => event.target;
const onKeydown = (event: KeyboardEvent) => event.key;
const onClipboard = (event: ClipboardEvent) => event.clipboardData;
const onWheel = (event: WheelEvent) => event.deltaY;
const onMouse = (event: MouseEvent) => event.clientX;
const onTouch = (event: TouchEvent) => event.touches;
</script>

<template>
  <!-- Each component, with an id, a name, and a listener for its element -->
  <RioAppBar id="x" aria-label="x" @focus="onFocus" />
  <RioBaselineAssistChip id="x" aria-label="x" @focus="onFocus" />
  <RioBadge id="x" aria-label="x" @focus="onFocus" />
  <RioBottomSheet id="x" aria-label="x" @focus="onFocus" />
  <RioButton id="x" aria-label="x" @focus="onFocus" />
  <RioButtonGroup id="x" aria-label="x" @focus="onFocus" />
  <RioCard id="x" aria-label="x" @focus="onFocus" />
  <RioCardActions id="x" aria-label="x" @focus="onFocus" />
  <RioCardContent id="x" aria-label="x" @focus="onFocus" />
  <RioCardHeader id="x" aria-label="x" @focus="onFocus" />
  <RioCardMedia id="x" aria-label="x" @focus="onFocus" />
  <RioCarousel id="x" aria-label="x" @focus="onFocus" />
  <RioCarouselItem id="x" aria-label="x" @focus="onFocus" />
  <RioCheckbox id="x" aria-label="x" @focus="onFocus" />
  <RioChipSet id="x" aria-label="x" @focus="onFocus" />
  <RioCircularProgress id="x" aria-label="x" @focus="onFocus" />
  <RioDatePicker id="x" aria-label="x" @focus="onFocus" />
  <RioDatePickerDialog id="x" aria-label="x" @focus="onFocus" />
  <RioDateRangePickerDialog id="x" aria-label="x" @focus="onFocus" />
  <RioDialog id="x" aria-label="x" @focus="onFocus" />
  <RioDivider id="x" aria-label="x" @focus="onFocus" />
  <RioFab label="Add" id="x" aria-label="x" @focus="onFocus" />
  <RioFabMenu label="Add" id="x" aria-label="x" @focus="onFocus" />
  <RioFabMenuItem label="Add" id="x" aria-label="x" @focus="onFocus" />
  <RioBaselineFilterChip id="x" aria-label="x" @focus="onFocus" />
  <RioFilterChip id="x" aria-label="x" @focus="onFocus" />
  <RioIcon id="x" aria-label="x" @focus="onFocus" />
  <RioIconButton label="Add" id="x" aria-label="x" @focus="onFocus" />
  <RioBaselineInputChip id="x" aria-label="x" @focus="onFocus" />
  <RioInputChip id="x" aria-label="x" @focus="onFocus" />
  <RioLinearProgress id="x" aria-label="x" @focus="onFocus" />
  <RioList id="x" aria-label="x" @focus="onFocus" />
  <RioListItem id="x" aria-label="x" @focus="onFocus" />
  <RioLoadingIndicator id="x" aria-label="x" @focus="onFocus" />
  <RioMenu id="x" aria-label="x" @focus="onFocus" />
  <RioMenuDivider id="x" aria-label="x" @focus="onFocus" />
  <RioMenuGroup id="x" aria-label="x" @focus="onFocus" />
  <RioMenuItem id="x" aria-label="x" @focus="onFocus" />
  <RioNavigationBar id="x" aria-label="x" @focus="onFocus" />
  <RioNavigationBarItem label="Home" id="x" aria-label="x" @focus="onFocus" />
  <RioNavigationRail id="x" aria-label="x" @focus="onFocus" />
  <RioNavigationRailItem label="Home" id="x" aria-label="x" @focus="onFocus" />
  <RioNavigationRailSection id="x" aria-label="x" @focus="onFocus" />
  <RioOverflowItem id="x" aria-label="x" @focus="onFocus" />
  <RioRadio id="x" aria-label="x" @focus="onFocus" />
  <RioRadioGroup id="x" aria-label="x" @focus="onFocus" />
  <RioRangeSlider id="x" aria-label="x" @focus="onFocus" />
  <RioScrollField id="x" aria-label="x" @focus="onFocus" />
  <RioSearch id="x" aria-label="x" @focus="onFocus" />
  <RioSelect id="x" aria-label="x" @focus="onFocus" />
  <RioSelectOption value="s" id="x" aria-label="x" @focus="onFocus" />
  <RioSideSheet id="x" aria-label="x" @focus="onFocus" />
  <RioSlider id="x" aria-label="x" @focus="onFocus" />
  <RioSnackbar id="x" aria-label="x" @focus="onFocus" />
  <RioSnackbarHost id="x" aria-label="x" @focus="onFocus" />
  <RioSplitButton menu-label="More" id="x" aria-label="x" @focus="onFocus" />
  <RioSubMenu id="x" aria-label="x" @focus="onFocus" />
  <RioBaselineSuggestionChip id="x" aria-label="x" @focus="onFocus" />
  <RioBaselineTextField id="x" aria-label="x" @focus="onFocus" />
  <RioSwitch id="x" aria-label="x" @focus="onFocus" />
  <RioTab value="a" label="Flights" id="x" aria-label="x" @focus="onFocus" />
  <RioTabPanel value="a" id="x" aria-label="x" @focus="onFocus" />
  <RioTabPanels id="x" aria-label="x" @focus="onFocus" />
  <RioTabs id="x" aria-label="x" @focus="onFocus" />
  <RioTextField id="x" aria-label="x" @focus="onFocus" />
  <RioThemeProvider id="x" aria-label="x" @focus="onFocus" />
  <RioTimeInput id="x" aria-label="x" @focus="onFocus" />
  <RioTimePickerDialog id="x" aria-label="x" @focus="onFocus" />
  <RioTimeScroll id="x" aria-label="x" @focus="onFocus" />
  <RioToolbar id="x" aria-label="x" @focus="onFocus" />
  <RioTooltip id="x" aria-label="x" @focus="onFocus" />

  <!-- As the components' pages write them -->
  <RioSlider id="volume" />
  <RioRangeSlider aria-labelledby="memory-label" />
  <RioChipSet aria-label="Size" />
  <RioLinearProgress aria-label="Upload" />
  <RioCircularProgress aria-label="Upload" />
  <RioLoadingIndicator aria-label="Loading" />
  <RioButtonGroup aria-label="View" />
  <RioTextField label="Age" type="number" name="age" autocomplete="off" @keydown="onKeydown" />
  <RioSwitch aria-label="Wi-Fi" name="wifi" />
  <RioCheckbox aria-labelledby="terms" name="terms" />
  <RioButton type="submit" form="signup" />
  <RioCheckbox required data-testid="terms" />
  <RioDivider data-testid="rule" />
  <RioSwitch required />
  <RioRadio value="a" required />
  <RioSearch readonly />
  <RioTextField label="Note" @paste="onClipboard" @cut="onClipboard" />
  <RioSlider @wheel="onWheel" />
  <RioButton hidden @mouseover="onMouse" @mouseout="onMouse" @mousemove="onMouse" />
  <RioCard @touchstart="onTouch" />

  <!-- An attribute no element takes is still refused, and so is one where nothing renders. -->
  <!-- @vue-expect-error -->
  <RioCheckbox frobnicate="x" />
  <!-- @vue-expect-error -->
  <RioChipSet frobnicate="x" />
  <!-- @vue-expect-error -->
  <RioTabGroup id="x" />
  <!-- @vue-expect-error -->
  <RioLocaleProvider id="x" />

  <!-- What a component gives the element inside it itself isn't the app's to give. -->
  <!-- @vue-expect-error -->
  <RioNavigationBarItem label="Home" :item="undefined" />
  <!-- @vue-expect-error -->
  <RioNavigationRailItem label="Home" locale="en" />
  <!-- @vue-expect-error -->
  <RioFilterChip baseline />
  <!-- @vue-expect-error -->
  <RioInputChip baseline />
  <!-- @vue-expect-error -->
  <RioTextField baseline />
</template>
