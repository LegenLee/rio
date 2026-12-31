<!-- 한 파일에 1000줄이 넘어서 쪼개야 함. 처음부터 LLM으로 만들어서 나중에 한국어 초안 작성하고 LLM으로 번역할 거임 -->

# Conventions

How the Rio repository is organized and how code in it is written. Read this before adding a package, a component, a primitive, or a shared helper.

## Packages

| Package            | Contents                                                                                                                                                                                                                                                                                                                                                       | Depends on                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `@rio-m3e/tokens`  | Design tokens: color (via MCU), elevation, motion, shape, typography, and states. Produces CSS variables, and the page's stylesheet, which holds the theme, the reset, and the utility classes (`createPageCss`).                                                                                                                                              | Nothing at runtime (MCU is bundled)                  |
| `@rio-m3e/core`    | Framework-agnostic logic: component prop types, defaults, state, and accessibility attributes, plus DOM behaviors shared across components (primitives).                                                                                                                                                                                                       | Nothing                                              |
| `@rio-m3e/styles`  | Plain CSS with no build step: component styles, plus shared base styles in `base/`, in cascade layers (see Cascade layers). Uses only `--rio-*` CSS variables. Also `reset.css`, a reset for the page, and `tailwind.css`, Rio's theme for Tailwind CSS 4.                                                                                                     | Nothing (reads the tokens' CSS variables at runtime) |
| `@rio-m3e/vue`     | Thin Vue adapters over `core`, styled by `styles`. `createRio` wires the page's stylesheet of `tokens` (`createPageCss`, `attachThemeSheet`) and the language into the app. Also `reset.css` and `tailwind.css`, which pass on `styles`' for an app that installs `@rio-m3e/vue` alone. Also a browser build, for pages without a bundler (see Browser build). | `core`, `styles`, `tokens`                           |
| `@rio-m3e/testing` | Test helpers the adapters share, such as `expectSkeleton` for the contract tests. Private: never published, no build.                                                                                                                                                                                                                                          | `core`                                               |
| `playground`       | Vite app for trying things out. Not published.                                                                                                                                                                                                                                                                                                                 | Everything                                           |
| `docs`             | The docs site (VitePress), with live examples. Published to GitHub Pages, not to npm. See Docs site.                                                                                                                                                                                                                                                           | Everything                                           |

Adapters own state. `core` only reports what should change, and the adapter decides how to store it (`v-model` in Vue, a callback prop in React). See `core/src/switch/switch.ts`.

- **The component APIs keep nothing between calls.** Whatever a component needs to remember, such as whether the date picker opened from the keyboard, is state the adapter holds, which `core` asks to change through `onChange`, `on<State>Change`, or `onStateChange`.
  - One exception: `createSnackbarQueue` keeps the snackbars asked for, each with its promise's resolver and its signal's abort listener, which settle and stop only from the queue. Every adapter would keep the same, so `core` keeps it, and reports each change at the front (`onChange`).
- **DOM behaviors report too.** What an `attach*` finds out about the elements the adapter renders, such as where the pointer hovers on the time picker's dial, whether a dialog's content overflows, or which open menu is inactive, it reports through a callback; the adapter keeps it, and the parts render it as attributes. What it measures goes the same way, rendered as attributes or as custom properties in a part's `style`: a growing text field's height, a docked search view's place, a FAB menu's room, the lengths a floating toolbar holds as it collapses into its FAB, whether items have gone into an overflow menu, the widths of the actions behind an item that swipes. A DOM behavior writes directly only where the adapter doesn't render (the app's own element a tooltip describes, the document's root, a primitive's own marks such as `data-ripple` and the overflow menu's `data-overflowed`); marks it puts on and takes off around a single press, such as the slider's `data-pressed` and `data-dragging`; a native control's own state, which the browser changes too, put back to the adapter's, such as an input's `checked` or `value`; and values no render could keep up with: ones that change every frame, such as a spring's or a drag's, ones undone within the same task, such as a size set for measuring, and where a motion starts or ends, held until the render of what it reported, as the length a collapsing toolbar moves from, or where a swiped item comes to rest. One element is a DOM behavior's own: the live region a reorderable list's moves by the keys are heard from, which it puts in the list's nearest `dialog` or `[aria-modal="true"]`, where a modal one keeps assistive technology, or else in the body, since the list's root, a `<ul>`, can't hold it as a part. A value that changes every frame may also go from one DOM behavior to another through the adapter without a render, as the tab panels' place in a swipe goes to the tab list's indicator. Detaching reports what it measured as gone, and never takes off what a part renders.

## Folder layout

Every component has one kebab-case id (`switch`, `button`, `icon-button`, `fab-menu`), and every package uses that same id:

```
packages/
  tokens/src/
    color/color.ts          color roles, key and static colors, MCU integration
    color/image.ts          source colors from an image or its pixels (the image's DOM part tested through @rio-m3e/vue)
    elevation/elevation.ts
    motion/motion.ts
    shape/shape.ts
    state/state.ts          state-layer opacities, focus indicator
    typography/typography.ts
    prefix.ts
    theme.ts                combines every token into CSS variables; nests a theme for a part of the page over another, and writes it as an element's style; writes the page's as a stylesheet in the `rio.theme` layer, the default one without the app's, with the page's reset before it in `rio.reset`, and the utility classes after it
    utilities.ts            the utility classes, in the `rio.utilities` layer (see Cascade layers)
    index.ts
  core/src/
    primitives/             DOM behaviors shared across components
      anchored-position/
        anchored-position.ts  places a floating element next to an anchor (see Overlays)
      bar-placement/
        bar-placement.ts    where a bar that moves with the scrolling sits, in the page's flow or sticky at the bottom, and how a bottom bar hides from there, through its margin or its inline `bottom`, for app bar, navigation bar, and toolbar (not exported)
        bar-placement.test.ts
      boxes/
        boxes.ts            boxesIn: the boxes an element lays out, through those with none of their own (`display: contents`), as a tooltip's around its button, for overflow and swipe (not exported)
      checkable/
        checkable.ts        keeps a native checkbox or radio button in line with the adapter's state
      corner-morph/
        corner-morph.ts     the corner radius, on top of spring-property
      destination-keys/
        destination-keys.ts  the keys of a navigation's destinations: the arrows, Home, End, and Space on a link, for navigation rail, navigation bar, and tabs (not exported)
      direction/
        direction.ts        isRtl: whether an element lays out right to left, for what mirrors
      document-order/
        document-order.ts   inDocumentOrder: items in the order of their elements in the page, for overflow and search, and for the adapters, which order the children that register with tabs and selects by it
      drag/
        claim.ts            which of the behaviors inside one another takes a press, for drag, slider, and the list's reorder (not exported)
        drag.ts             a pointer's drag past a threshold, held to an axis if asked, for switch, bottom sheet, carousel, and swipe
        swallow-click.ts    swallowing the click that follows a drag, for drag and the list's reorder (not exported)
      fieldset/
        fieldset.ts         tells whether a disabled `<fieldset>` around an element disables it, for the controls that are a `<div>`, and for the date picker's calendar
      focus/
        focus.ts            tabbablesIn: what Tab stops at, for dialog, focus-return, bottom sheet, search, toolbar, carousel, snackbar, overflow, and tab-wrap; isVisible, for focus-return, snackbar, and destination-keys; hasBox, whether an element is rendered at all, for frame-loop, anchored-position, search, overflow, and button group; isRadio, for list and toolbar; focusIsNowhere, for where the focus goes once its element is gone; attachFocusWithin, whether a list that closes had the focus, for menu, FAB menu, and select (not exported)
        focus.test.ts       with utils' FOCUSABLE_SELECTOR and TEXT_ENTRY_SELECTOR, which match elements
      focus-return/
        focus-return.ts     the focus given back to the element outside that had it last, as an element goes out of reach with the focus in it, and handed over as a sheet's element changes with `modal`, for the sheets (not exported)
      form-reset/
        form-reset.ts       tells when a form has put its controls back, for the components that show the adapter's state on them
      frame-loop/
        frame-loop.ts       drawing on every frame while something runs and the element shows, for progress and loading indicators (not exported)
      modal/
        modal.ts            a `<dialog>` shown modally: Escape and a click on the scrim, the scroll lock, Tab going round, and the end of its closing, from motion-end, for dialog, sheets, navigation rail, and search (not exported)
        scrim.ts            a click on a modal `<dialog>`'s scrim, for modal (not exported)
        scroll-lock.ts      the page's scroll, locked while a modal is open, for modal (not exported)
        tab-wrap.ts         Tab going round a modal overlay's elements, from them or from a region focused for reading, for modal (not exported)
      motion-end/
        motion-end.ts       when a closing motion ends, the last one only, and not waiting for what never ends, for modal, snackbar, and the sheets (not exported)
        motion-end.test.ts
      overflow/
        overflow.ts         which trailing items fit in a row or a column, the rest going into a menu, for app bar, toolbar, and button group; it waits while the toolbar's length is held
      overlay/
        overlay.ts          the top layer and the order of Rio's overlays (see Overlays); inOverlayWithin, whether an element is in an overlay inside another in the markup, for toolbar, overflow, and swipe (not exported)
      press-keys/
        press-keys.ts       a button's keys on an element with role="button", and a link's Space, for card and carousel items; followLinkOnSpace, a link's Space, for destination-keys and list too (not exported)
        press-keys.test.ts
      reduced-motion/
        reduced-motion.ts   prefersReducedMotion, for the spatial motion JavaScript drives; REDUCED_MOTION_QUERY, for what follows its changes
      ripple/
        ripple.ts
        ripple.test.ts
      roving-focus/
        roving-focus.ts     moveFocus, the arrows, Home, and End through a group's elements, for chip set, list, toolbar, navigations, and button group; attachTabStop, a group that is one stop in the tab order, for chip set and list (not exported)
        roving-focus.test.ts
      scroll-end/
        scroll-end.ts       when a scroll stops: `scrollend`, or 150ms after the last scroll without it, for scroll-follow and snap-scroll (not exported)
      scroll-follow/
        scroll-follow.ts    moves an element with the scrolling under it, hiding or collapsing, for app bar, navigation bar, toolbar, and FAB (not exported)
      scroll-target/
        scroll-target.ts    what a component follows the scrolling of: the app's element, or the document, in the window or in the body, for scroll-follow and app bar (not exported)
        scroll-target.test.ts
      shapes/               the Material shape library and morphs, ported from androidx (see Ported code)
      sideways-scroll/
        sideways-scroll.ts  inSidewaysScroller: whether an element scrolls sideways, or one around it does, for tab panels and swipe (not exported)
        morph.ts            Morph.kt, and so on: one file for each of the original's
        material-shapes.ts  Compose Material3's MaterialShapes, by name
        path.ts             cubicsPath and cubicsShape: cubics as SVG path data and as CSS shape() (Rio's own)
        goldens.ts          reads the original's output and builds each case with the port (tests only)
        goldens.test.ts     the port against the original's output
        __goldens__/        that output, as JSON (see Goldens)
      snap-scroll/
        snap-scroll.ts      a scroller whose items snap one at a time: the item nearest, who moved it, when it rests, for scroll field, the modal date picker's months, and tab panels (not exported)
      spring/
        spring.ts           spring math and driver, used by other primitives
      spring-property/
        spring-property.ts  springs a value toward a CSS target per state; inlineVar, an inline custom property for its value, for switch and split button
      swipe/
        swipe.ts            swiping an item sideways to reveal the actions behind it or take it away, by touch, a pen, a trackpad's sideways scroll, and a mouse if asked, for card and list item; on top of drag and spring; SWIPE_SIDES and SWIPE_MODES, the sides and what a swipe does
      typeahead/
        typeahead.ts        createTypeahead: moving by typing the start of a label, and which keys add to it, for list, menu, and select (not exported)
        typeahead.test.ts
      zoom/
        zoom.ts             zoomOf: an element's CSS zoom, for what measures in the page's px and writes or compares in an element's own (not exported)
        zoom.test.ts
    accent/
      accent.ts             AccentColor, and accentVars, core's own: a component's `color` as the accent variables (see Core output)
      accent.test.ts
    density/
      density.ts            Density, DENSITIES, and densityVars, core's own: a component's `density` as `--rio-density` (see Core output)
      density.test.ts
    breakpoints/
      breakpoints.ts        BREAKPOINTS, BREAKPOINT_WIDTHS, and breakpointQuery: the window widths at which a layout changes, for adaptive dialogs and the search view
      breakpoints.test.ts
    actionable/
      actionable.ts         actionKind, actionAttrs, and actionClick: an element that acts as a whole, a link, a button with `role="button"`, or neither, for card and carousel item
      actionable.test.ts
    destination/
      destination.ts        createDestination: a navigation destination's active state, link or button, and badge; createDestinationItem, the item that holds it, its parts, and its click; for the navigation rail and the navigation bar
      destination.test.ts
    app-bar/
      app-bar.ts            small and flexible app bars: props, parts, the headline's heading level
      interaction.ts        whether content is scrolled under it, hiding or collapsing on scroll, and the trailing buttons' room for their overflow menu (DOM, tested through the Vue component)
      app-bar.test.ts
    badge/
      badge.ts              the badge's text, a count up to its max, and its own color variables
      badge.test.ts
      item-badge.ts         createItemBadge, createBadgedName: the badge a destination, a tab, or a menu item carries, its props and its text, and a name with that text read after it
      item-badge.test.ts
    bottom-sheet/
      bottom-sheet.ts       the bottom sheet, standard or modal: props, parts, its two heights, its full height, and the drag handle's and the collapse button's presses
      settle.ts             the height a drag lets go at goes on to, for both
      parts.ts              the parts both drag by, followed as they render, whether the content is scrolled from its top, what raises the sheet from its lower height (a scroll of the content down, a wheel, and the keyboard's focus), and the elements each measures (DOM, tested through the Vue component)
      interaction.ts        a modal sheet: the modal, measuring its heights, and its drags; attachBottomSheet picks this or standard.ts by the root, and hands the focus over as `modal` changes, from primitives/focus-return (DOM, tested through the Vue component)
      standard.ts           a standard sheet: measuring its room and its heights, its drags, the focus that lowers it again, and the focus as it closes (DOM, tested through the Vue component)
      bottom-sheet.test.ts
      settle.test.ts
    button/                 component logic
      button.ts
      button.test.ts
    button-group/
      button-group.ts       props and selection rules
      interaction.ts        arrow keys and pressed widths (DOM, tested through the Vue component)
    card/
      card.ts               the card, a container, a link, or a button: props and parts; the swipe's root around it, and the actions behind it; the blocks of its content
      interaction.ts        a button card's Enter and Space, and a link card's Space, from primitives/press-keys (DOM, tested through the Vue component)
      card.test.ts
    carousel/
      carousel.ts           the carousel and its items: props, parts, the layouts, and the large item's width and the snaps the parts render
      interaction.ts        the keylines for the list's width, each item moved and masked every frame, the keys, and a mouse's drag (DOM, tested through the Vue components)
      carousel.test.ts      the carousel's props and parts, and its items' kinds
      arrangement.ts        ported from Compose Material3 (see Ported code), one file for each of the original's: the arrangement of large, medium, and small items
      keyline-list.ts       the keylines and their lists
      keylines.ts           the multi-browse, uncontained, and hero keylines
      strategy.ts           the keylines' steps at the start and the end, and the keylines for a scroll offset
      keyline-snap-position.ts  where each item snaps
      item.ts               an item's size, place, and mask for a scroll offset: Carousel.kt's carouselItem
      *.test.ts             the original's tests, ported, beside carousel.test.ts
      goldens.ts            reads the original's output and builds each case with the port (tests only)
      goldens.test.ts       the port against the original's output
      __goldens__/          that output, as JSON (see Goldens)
    checkbox/
      checkbox.ts           props, parts, and what a change asks for
      checkbox.test.ts
    chip/
      chip.ts               assist, filter, input, and suggestion chips, in the expressive or the baseline style, and the chip set: props, parts, selection
      interaction.ts        the chip set's tab stop, arrow keys, and focus after a removal (DOM, tested through the Vue components)
      chip.test.ts
    date-picker/
      date.ts               ISO dates and months, and writing and reading them as a language does
      calendar-shared.ts    what the month calendar and the range calendar share: limits, names, the months a list of them renders, the days' buttons, keys (internal)
      date-picker.ts        the calendar, the field's reading, and the docked and modal pickers' parts; pickerDialog, what the date's and the range's dialogs share
      date-range-picker.ts  the range calendar, its window of months, and the range dialog's parts
      interaction.ts        the calendars' keys and focus; the modal calendar's months side by side, which a swipe turns (`attachMonthPages`); the range calendar's months as they scroll; the dialogs' focus as they open, switch modes, and re-render (`attachDatePickerDialog`); the docked calendar's popover (DOM, tested through the Vue components)
      date.test.ts
      date-picker.test.ts
      date-range-picker.test.ts
    dialog/
      dialog.ts             props, parts, and the role
      variant.ts            showsFullScreen: whether a variant shows full-screen in a window, for the dialog and the date pickers' dialogs
      interaction.ts        opening, closing requests, focus, and scrolling (DOM, tested through the Vue component)
      dialog.test.ts
    divider/
      divider.ts            the divider: horizontal or vertical, full width or inset
      divider.test.ts
    icon/
      icon.ts               the app's icons by alias and by name, and an icon's parts: SVG paths or a font's glyph, and its own size (see docs/intro/icons.md, docs/components/icon.md)
      icon.test.ts
    fab/
      fab.ts                the FAB and the extended FAB: props, parts, and the click
      interaction.ts        shrinking on scroll (DOM, tested through the Vue component)
      fab.test.ts
    fab-menu/
      fab-menu.ts           the FAB menu and its items: props, parts, the toggle, and closing on a choice
      interaction.ts        what closes it, where the focus goes, and the items' room (DOM, tested through the Vue components)
      fab-menu.test.ts
    icon-button/
      icon-button.ts        wraps createButton
      icon-button.test.ts
    list/
      list.ts               the list and its items: props, parts, roles, the selection, the number of lines, the actions behind an item that swipes, and a reorderable list's handles and announcements
      interaction.ts        the list's tab stop and keys, which reach the secondary actions; the lines of an item's text; whether an item takes no presses (DOM, tested through the Vue components)
      reorder.ts            moving a reorderable list's items down the column, by a drag or the keys (DOM, tested in vue/src/list/reorder.test.ts)
      list.test.ts
    loading-indicator/
      loading-indicator.ts  props, parts, the loop's and a value's moments, and the shape drawn at each (see Ported code)
      interaction.ts        drawing the shape every frame while it loops (DOM, tested through the Vue component)
      loading-indicator.test.ts
    locale/
      locale.ts             the language a component uses, and the first day of its week (see docs/intro/localization.md)
      messages.ts           the message tables' shape, lookup, and placeholders
      messages/             one table per language: en.ts, ko.ts
      locale.test.ts
    menu/
      menu.ts               the menu, its items, submenus, groups, and dividers: props, parts, selection
      interaction.ts        opening, placement, keyboard, focus, and submenus (DOM, tested through the Vue components)
      menu.test.ts
    navigation-bar/
      navigation-bar.ts     the bar and its destinations: props, parts, the active destination
      interaction.ts        its destinations' keys, from primitives/destination-keys, and hiding on scroll (DOM, tested through the Vue components)
      navigation-bar.test.ts
    navigation-rail/
      navigation-rail.ts    the rail, its destinations, and its sections: props, parts, the active destination, where the content shows
      interaction.ts        the arrow keys, Space on a link, and the modal (DOM, tested through the Vue components)
      motion.ts             the destinations' motion between the two layouts, as the spec's video has it (DOM, tested through the Vue components)
      navigation-rail.test.ts
    overflow/
      overflow.ts           the overflow menu of app bar, toolbar, and button group: its props and settings, parts, the selection of the items in it, and the item of the app's own in the row
      overflow.test.ts
    progress/
      progress.ts           linear and circular indicators: props, parts, and the waves' paths
      interaction.ts        drawing the waves over the flat indicators, every frame (DOM, tested through the Vue components)
      progress.test.ts
    radio/
      radio.ts              the group and its radio buttons: props and parts
      interaction.ts        where engines differ: Shift+Tab into a group with nothing selected, and the arrow keys at either end (DOM, tested through the Vue components)
      radio.test.ts
    scroll-field/
      scroll-field.ts       props, parts, keys, the values it takes, and the text typed for them
      interaction.ts        the native scroll and its snapping (`primitives/snap-scroll`), the wheel's steps, and typing (DOM, tested through the Vue component)
      scroll-field.test.ts
    search/
      search.ts             the search bar and its view: props, parts, the layout, and what the status announces
      interaction.ts        the view as a modal dialog, a docked view's place, the arrow keys, and the announcements (DOM, tested through the Vue component)
      search.test.ts        the defaults against the props' types; the rest is tested through the Vue component
    select/
      select.ts             the select and its options: props, parts, the selection, and the native <select>'s values
      interaction.ts        the list as a popover below the field, the keys, typing to find, and the native <select> (DOM, tested through the Vue components)
      select.test.ts
    side-sheet/
      side-sheet.ts         the side sheet, standard or modal: props, parts, and the close button's press
      interaction.ts        a modal side sheet, a standard one's focus as it closes, from primitives/focus-return, the end of either's closing motion, and the focus as `modal` changes (DOM, tested through the Vue component)
      side-sheet.test.ts
    slider/
      slider.ts             the slider and the range slider: props, parts, and the values they take
      interaction.ts        the pointer, the inputs' values, and the inset icon's room, from its box (DOM, tested through the Vue components)
      slider.test.ts
    snackbar/
      snackbar.ts           the snackbar and its host: props and parts
      queue.ts              the app's snackbars, one at a time, and how each ended
      interaction.ts        showing, placing above what is under it and beside a rail, the time, the keys and the focus, the announcement it reports, waiting for a modal dialog, and the end of its closing motion, from primitives/motion-end (DOM, tested through the Vue components)
      snackbar.test.ts
      queue.test.ts
    split-button/
      split-button.ts       two createButtons, and the trailing one's menu state
      menu-icon.ts          the menu icon's springs (DOM, tested through the Vue component)
      split-button.test.ts
    switch/
      switch.ts             props, parts, and Enter, over a native checkbox
      handle.ts             the handle's springs and drag (DOM, tested through the Vue component)
      switch.test.ts
    tabs/
      tabs.ts               the tab list, its tabs, their panels, the panels' box, and the group that ties them: props, parts, the selection, the panel most in view, and the ids
      interaction.ts        the arrow keys, the indicator's two springs and its following a swipe, a scrollable row's scrolling, and the panels' box on a snap scroller (DOM, tested through the Vue components)
      tabs.test.ts
    text-field/
      text-field.ts         filled and outlined, in the expressive or the baseline style: props, parts, the label, errors, the browser's validation message, and the counter
      interaction.ts        a press on the field focuses the input; a growing field's fit to its text; the browser's validation messages and their announcements (DOM, tested through the Vue component)
      text-field.test.ts
    theme-provider/
      theme-provider.ts     the element without a box that holds a part of the page's theme in its style
      theme-provider.test.ts
    time-picker/
      time.ts               HH:MM times, and a language's clock and its AM and PM
      time-picker.ts        the input and scroll pickers and the dialog: their parts, the dial's numbers, the scroll fields' props, and reading typed times
      interaction.ts        the dial's pointer and keys, AM and PM's arrow keys, and the focus from a scroll field to its text input (DOM, tested through the Vue components)
      time.test.ts
      time-picker.test.ts
    toolbar/
      toolbar.ts            docked and floating toolbars, and a floating one with a FAB: props, the parts, what the FAB takes from it, and the lengths it holds as it collapses
      interaction.ts        the arrow keys, Home, and End between the items, hiding on scroll, and collapsing into the FAB, which it measures and reports (DOM, tested through the Vue component)
      toolbar.test.ts
    tooltip/
      tooltip.ts            plain and rich tooltips: props, parts, roles, placement
      interaction.ts        showing, hiding, and ARIA on the element (DOM, tested through the Vue component)
      tooltip.test.ts
    parts.ts                PartAttrs, CancelableEvent, KeyEvent, SelectionChange, InnerButton, and mergePartAttrs (see Core output)
    utils/                  level 2 helpers (see Shared helpers)
      css.ts                parsePx: a computed px length as a number, for the DOM behaviors
      disabled.ts           isBlocked and disabledAttrs: disabled and soft-disabled, for every component with both; DISABLED_SELECTOR, the elements that take no presses now, for ripple, drag, and menu
      focus.ts              FOCUSABLE_SELECTOR: the elements that take the focus themselves, for text field, select, and list; rovingTabindex, the `tabindex` of a group's tab stop and of the rest, for chips and list items
      focus.test.ts         rovingTabindex; FOCUSABLE_SELECTOR matches elements, so its test is primitives/focus's, in the browser
      intl.ts               dateTimeFormat and numberFormat: one Intl format for each language and options; formatNumber, a number in a language's digits, for date pickers, time picker, and badge
      keyboard.ts           hasModifier: Alt, Ctrl, or Meta held, for the keys components leave to shortcuts; MODIFIER_KEYS, the three, for snackbar's shortcut too; TEXT_ENTRY_SELECTOR, the fields whose keys a component leaves alone, for list and toolbar, and whose presses a swipe leaves alone; ARROW_KEYS, for list and toolbar; FIELD_SELECTOR, fields of every kind, which keys taken from what is inside a component leave alone, for tab panels and the list's reorder
      keyboard.test.ts      hasModifier and ARROW_KEYS; TEXT_ENTRY_SELECTOR and FIELD_SELECTOR match elements, so their test is primitives/focus's, in the browser
      link.ts               linkAttrs: an `<a>`'s attributes as a link, disabled or not, for buttons and chips
      number.ts             parseFloatStrict, a number as Kotlin reads it, for the shapes' parsers; addSteps, for slider and scroll field; clamp; zeroPad, for dates, times, and scroll fields
      object.ts             resolveProps, which every component with defaults reads its props through
      progress.ts           a value's share of its range and the progressbar ARIA, for progress and loading indicators
      selection.ts          selectedValues, isSelected, and nextSelection: a group's rules for choosing one or many, for button groups, chip sets, lists, menus, and selects
      style.ts              partStyle: a part's `style` from its custom properties, for every part that has one; px, a length for one
      swipe.ts              swipeRest and swipeActionsAttrs: where an item that swipes rests, and the actions behind a side, for card and list item
    index.ts
  styles/src/
    base/                   CSS shared across components
      accent.css            the accent variables a component's `color` sets, back to `initial` in overlays (see Core output)
      anchored-position.css pairs with core's primitives/anchored-position
      corner-morph.css      pairs with core's primitives/corner-morph
      density.css           registers `--rio-density`, the density scale, as an integer
      direction.css         the line's direction from `dir`, as `--rio-dir-sign`, for the stylesheets that lay out or draw differently right to left
      focus-ring.css        the keyboard focus ring: on the focused element, or with `rio-focus-ring-target` on another that rings for it
      layers.css            the order of Rio's layers, alone, which every other stylesheet imports first (see Cascade layers)
      overflow.css          pairs with core's primitives/overflow: hides the items in the menu, and shows the menu's button
      reduced-motion.css    imported by every component that uses motion tokens; pairs with core's primitives/reduced-motion
      reorder.css           pairs with core's list/reorder.ts: the item picked up over the others, and no text selected or callout shown on a long press
      ripple.css            pairs with core's primitives/ripple
      swipe.css             pairs with core's primitives/swipe: moves and fades what swipes, and sizes the actions behind it to the room it leaves
      state-layer.css
      target-size.css       registers `--rio-target-size`, the least size of a press target at density 0, as a length
      touch-target.css      the press target, past what shows, of buttons, chips, tabs, the time picker's period buttons, and the date picker's days, years, and menu buttons
    app-bar.css             sets --rio-button-standard-content-color for the leading button
    badge.css               the small and large badge, and its place at the corner of what it marks
    button.css
    button-group.css
    card.css                the three variants, actionable and disabled, the actions behind a card that swipes, and the blocks of a card's content
    carousel.css            the list that scrolls the items, and each item moved, masked, and snapped as attachCarousel writes
    checkbox.css            reads --rio-control-unselected-color, as radio.css does
    chip.css                the four chips and the chip set
    date-picker.css         the docked and modal date pickers, and the range picker, on text-field.css and dialog.css
    dialog.css
    divider.css
    icon.css                RioIcon, and an icon font's glyph sized to its box; components size `.rio-icon` in their icon places
    fab.css                 the FAB and the extended FAB, and the label's growing and shrinking
    fab-menu.css            the FAB turning into the close button, and the items growing from their end above it
    icon-button.css         layered on top of button.css
    list.css                the list and its items, standard and segmented, the actions behind an item that swipes, and the dragged item and its handle; sets --rio-button-standard-content-color and --rio-control-unselected-color beside an active item's action
    loading-indicator.css
    menu.css
    navigation-bar.css      vertical and horizontal items, and by the window's width
    navigation-rail.css     collapsed and expanded, the destinations' two layouts, sections, and the modal
    progress.css            the linear and circular indicators, flat, and their indeterminate motion
    radio.css               the radio buttons and their group
    scroll-field.css
    search.css              the contained search bar, and its view, docked or full-screen
    select.css              the select, on text-field.css and menu.css: the field's value, the arrow, the list, and a soft-disabled field's focus ring
    sheet.css               the bottom sheet and the side sheet, standard or modal
    slider.css              the slider and the range slider
    snackbar.css            the snackbar, and its host at the bottom of the window
    split-button.css        layered on top of button.css
    switch.css
    tabs.css                primary and secondary, fixed and scrollable, and each tab's own indicator
    text-field.css
    time-picker.css         the input, scroll, and dial time pickers, and their dialog, on scroll-field.css and dialog.css
    reset.css               no margin or padding on `html` and `body`, which no component imports (see Cascade layers)
    tailwind.css            Rio's theme for Tailwind CSS 4 (`@theme inline`), not one of Rio's stylesheets (see Cascade layers)
    theme-provider.css      lays a part of the page's theme out as if it weren't there (`display: contents`)
    toolbar.css             sets the --rio-button-*-color variables button.css reads
    tooltip.css
    styles.test.ts          each stylesheet in its layer, media queries on breakpoints, icon slots giving way to an icon's own size, and reset.css and tailwind.css against the tokens
  styles/unused/            kept for reference, not published (`files` ships only `src/`) nor imported
    navigation-rail/        the rail's motion on CSS transitions, in place of core's navigation-rail/motion.ts
  vue/reset.css             passes on styles' reset.css, for an app that installs @rio-m3e/vue alone
  vue/tailwind.css          passes on styles' tailwind.css, as reset.css does its own
  vue/css.d.ts              an empty declaration for reset.css, which an app imports from TypeScript
  vue/type-tests/           an app's view of the components, checked with `strictTemplates`: the sources by `pnpm typecheck`, the built declarations by `pnpm typecheck:dist`
    v-model.vue             `v-model` on the app's own refs, of narrower types than the components' values, and each named model on a ref of its own type
    attrs.vue               the attributes and listeners each component passes on, as the components' pages give them
    exports.vue             what an app uses beside the components, of each kind, from @rio-m3e/vue
    loading.vue             a loading button's positions and indicators, those each kind of button takes
    dist-exports.mjs        each type the built declarations name, one an app can import from @rio-m3e/vue, in `pnpm typecheck:dist`
  vue/src/
    app-bar/
      AppBar.vue
      context.ts            tells what is inside that it is in an app bar, as a tooltip there asks
    badge/
      Badge.vue             the anchor around the default slot, or the badge on its own
    bottom-sheet/
      BottomSheet.vue       a place at the bottom of the app's layout that the sheet rises from, or a <dialog> shown modally at the bottom of the window (see bottom-sheet.md)
    button/
      Button.vue
      indicator.ts          a loading button's indicator, the component the app gives or the circular one, for the icon button and the split button too
    button-group/
      ButtonGroup.vue
      context.ts            the key under which the group provides itself, core's ButtonGroupContext, which core's buttons read (`group`)
    card/
      Card.vue              a <div>, an <a> with href, or a role="button" <div> with a click listener (see card.md)
      CardMedia.vue         media to the card's edges
      CardHeader.vue        a thumbnail, the headline and the subhead, and a trailing element
      CardContent.vue       supporting text
      CardActions.vue       buttons at the card's end
    carousel/
      Carousel.vue          the list, which keeps the large item's width and the snaps attachCarousel measures
      CarouselItem.vue      an <li> around a link, a role="button" <div>, or a static role="group" <div>; class and style on the <li>
      context.ts            what a carousel provides to its items: their places and where each snaps
      Carousel.vrt.test.ts  screenshot test (see Visual regression)
    checkbox/
      Checkbox.vue          a native checkbox; class and style on the root, other attributes on the input
    chip/
      FilterChip.vue        the expressive filter chip: FilterChipBase, in its style
      InputChip.vue         the expressive input chip: InputChipBase, in its style
      BaselineAssistChip.vue
      BaselineFilterChip.vue  the baseline filter chip: FilterChipBase, in its style
      BaselineInputChip.vue  the baseline input chip: InputChipBase, in its style
      BaselineSuggestionChip.vue
      FilterChipBase.vue    a filter chip in the style `baseline` picks; class and style on the root, other attributes on the toggle (internal)
      InputChipBase.vue     an input chip in the style `baseline` picks; class and style on the root, other attributes on the chip's action (internal)
      props.ts              FilterChipAppProps and InputChipAppProps, what an app gives each filter or input chip besides core's props, and the chips' slots and events, in either style
      ChipSet.vue           holds the selection and the tab stop, and gives the chips their keys
      context.ts            the key under which the set provides itself, core's ChipSetContext; useChipSetItem, the set around a chip and its key among the set's chips
      Chip.vrt.test.ts      screenshot test (see Visual regression)
    corner-morph/
      corner-morph.ts       v-corner-morph, used inside components (not exported yet)
    date-picker/
      DatePicker.vue        the docked picker: a field, and the calendar below it; class and style on the root, other attributes on the field's input
      DatePickerDialog.vue  the modal picker, a calendar or a field in a dialog
      DateRangePickerDialog.vue  the range picker, a dialog of months one under another, or two fields
      DatePickerCalendar.vue  the month calendar the two pickers share (internal)
      DateRangeCalendar.vue  the months one under another, for the range picker and a full-screen date picker (internal)
      PickerDialog.vue      the dialog the two dialogs share: the <dialog> and its behavior, the bar, the header, and the buttons, around their calendar and fields (internal)
      props.ts              DatePickerAppProps: what an app gives every date picker besides core's props
      month-pages.test.ts   core's attachMonthPages, turning past the months beside, which no arrow of the modal does, and under a CSS zoom
    destination/
      DestinationItem.vue   a navigation bar's or rail's item: the <li>, the action, the indicator, the icon with its badge, and the label (internal)
    dialog/
      Dialog.vue            a <dialog> shown modally (see dialog.md)
    divider/
      Divider.vue
    icon/
      Icon.vue              RioIcon: an icon by its value, its name, or its alias
      icons.ts              the icons createRio provides, and useIconOfAlias for the components' icon slots
      aliases.test.ts       the docs' icon registries in the components they are for
    fab/
      Fab.vue
      Fab.vrt.test.ts       screenshot test (see Visual regression)
    fab-menu/
      FabMenu.vue           the FAB, the close button it turns into, and the items' group
      FabMenuItem.vue
      context.ts            what a FAB menu provides to its items
      FabMenu.test.ts
      FabMenu.vrt.test.ts   screenshot test (see Visual regression)
    fieldset/
      fieldset.ts           useFieldset: core's attachFieldset on a component's root, for its `fieldsetDisabled`
      fieldset.test.ts      every form control in a disabled `<fieldset>`: its look, its use, its focus, and what a form gets
    icon-button/
      IconButton.vue
      inner-button.ts       innerButtonProps: an icon button a component holds, core's InnerButton, as RioIconButton's props
      inner-button.test.ts
    locale/
      LocaleProvider.vue    RioLocaleProvider: the language and the messages for the components inside
      locale.ts             useLocale and useMessages: a component's language and its text, from its props or what is provided; useItemText, an item's, from its container or its own
    list/
      List.vue              the list, which keeps the selection and the tab stop, and tells of a reorderable list's moves
      ListItem.vue          class and style on the <li>, other attributes on the link or button when there is one
      context.ts            the key under which a list provides itself, core's ListContext, which core's items read (`list`)
    loading-indicator/
      LoadingIndicator.vue
      LoadingIndicator.vrt.test.ts  screenshot test (see Visual regression)
    navigation-bar/
      NavigationBar.vue
      NavigationBarItem.vue  class and style on the <li>, other attributes on the link or button
      NavigationBar.vrt.test.ts  screenshot test (see Visual regression)
      context.ts            what a bar provides to its destinations
    navigation-rail/
      NavigationRail.vue    the rail: its content in its place, and again in its modal while that shows
      NavigationRailPanel.vue  the content, a <nav>: the header, with the menu button and the FAB, then the destinations (internal)
      without-refs.ts       WithoutRefs: the modal's content without the app's template refs, which stay on the rail's own (internal)
      NavigationRailItem.vue  class and style on the <li>, other attributes on the link or button
      NavigationRailSection.vue
      context.ts            what a rail provides to its destinations and sections
      NavigationRail.test.ts  the rail, its modal, and its server render and hydration
      NavigationRail.vrt.test.ts  screenshot test (see Visual regression)
    progress/
      LinearProgress.vue
      CircularProgress.vue
      Progress.vrt.test.ts  screenshot test (see Visual regression)
    ime/
      composing.ts          useComposingInput: the value follows an IME's composing text, for the text field and the search
    model/
      model.ts              useValueModel: `v-model`'s value as defineModel keeps it, for a component that declares its event itself
    attach/
      attach.ts             useAttached: a core DOM behavior on an element of a component's template, attached, followed after each render, and detached
    attrs/
      attrs.ts              ElementAttrs, ActionAttrs, ControlAttrs, and FieldAttrs: the attributes a component passes on to an element inside, for its props' type; useRestAttrs, those attributes but class and style, which dress its root
      attrs.test.ts         those attributes stay out of the components' runtime props
    overflow/
      overflow.ts           useOverflowHost, for the app bar, toolbar, and button group, and useOverflowItem, which the buttons register with
      OverflowMenu.vue      the "More options" button and the menu of the items that don't fit (internal)
      OverflowItem.vue      content of the app's own in the row, and in the menu in its place
      Overflow.test.ts
    overlay/
      presses.ts            keepPresses: stops core's OVERLAY_PRESS_EVENTS on an overlay's root, with v-on
      shown.ts              useShownWhileOpen: content that shows from opening until the closing motion ends, for core's `shown`
    radio/
      RadioGroup.vue        holds the selection and gives the radio buttons their name
      Radio.vue
      context.ts            the key under which the group provides itself, core's RadioGroupContext, which core's radio buttons read (`group`)
    registry/
      registry.ts           useRegistry: what a component's children register with it, in the order of their elements, for tabs, tab panels, select, and carousel
    ripple/
      ripple.ts             the v-ripple directive, and useRipple for presses that ripple on a part
    scroll-field/
      ScrollField.vue
      ScrollField.vrt.test.ts  screenshot test (see Visual regression)
    search/
      Search.vue            the bar and the view; class and style on the root, other attributes on the view's input
      Search.test.ts
    select/
      Select.vue            the field, the list, and a hidden native <select>; class and style on the root, other attributes on the field
      SelectOption.vue      an option, which registers its value and its label with the select
      AfterOptions.vue      renders what shows the options' labels after the options are set up (internal)
      context.ts            what the select provides to its options
      Select.test.ts        the select, and its server render and hydration
      Select.vrt.test.ts    screenshot test (see Visual regression)
    side-sheet/
      SideSheet.vue         a <dialog> shown modally, or an element beside the content (see side-sheet.md)
    slider/
      Slider.vue            a native range input; class and style on the root, other attributes on the input
      RangeSlider.vue       two native range inputs in a group, which takes the app's attributes
      Slider.vrt.test.ts    screenshot test (see Visual regression)
    snackbar/
      SnackbarHost.vue      around the app's content: shows the snackbars useSnackbar asks for (see snackbar.md)
      Snackbar.vue          the snackbar alone, as the host draws it
      snackbar.ts           useSnackbar, and what the host provides
      Snackbar.vrt.test.ts  screenshot test (see Visual regression)
    split-button/
      SplitButton.vue       the leading button and the trailing one, which opens what the app gives it
    swipe/
      swipe.ts              useSwipe: attachSwipe on the element a card or a list item swipes, and the widths it measures
    switch/
      Switch.vue            a native checkbox; class and style on the root, other attributes on the input
      Switch.vrt.test.ts    screenshot test (see Visual regression)
    tabs/
      TabGroup.vue          holds the selection and ties a tab list to its panels; renders nothing of its own; passes a swipe across the panels to the tab list
      Tabs.vue              class and style on the row, other attributes on the tab list
      Tab.vue
      TabPanels.vue         the panels side by side, which slide and swipe
      TabPanel.vue
      context.ts            what a group provides to its tab list and panels, and a tab list to its tabs
      Tabs.test.ts
      Tabs.vrt.test.ts      screenshot test (see Visual regression)
    text-field/
      TextField.vue         the expressive text field: TextFieldBase, in its style; holds the value
      BaselineTextField.vue  the baseline text field: TextFieldBase, in its style; holds the value
      TextFieldBase.vue     a text field in the style `baseline` picks, the date pickers' too; class and style on the root, other attributes on the input (internal)
      props.ts              TextFieldAppProps, what an app gives a text field besides core's props, and its slots and event, in either style
    time-picker/
      TimeInput.vue         the input time picker, on the page
      TimeScroll.vue        the scroll time picker, on the page, which switches to the text input
      TimePickerDialog.vue  the dial or scroll time picker in a modal dialog
      TimePickerBody.vue    the fields, AM and PM, and the dial, which the three share (internal)
      time-picker.ts        useTimePicker: the language, the state, the core API, and the dial's behavior, which the three share; their props' type
    rio/
      rio.ts                createRio: the theme, the reset, and the language for the whole app, which it provides
    theme/
      ThemeProvider.vue     a theme for a part of the page, nested over the one around it
      context.ts            what createRio and each provider give what is inside: the theme's options
      source-colors.test.ts source colors read from an image in the browser, passed on from tokens
      theme-sheet.test.ts   tokens' attachThemeSheet in a frame's document, in the browser
    toolbar/
      Toolbar.vue           the toolbar, or with a FAB, the group of the two
      context.ts            what a toolbar provides to the FAB beside it
      FabPlace.vue          the FAB's place, which provides it to the `fab` slot alone
    tooltip/
      Tooltip.vue           wraps the element it is for (see tooltip.md)
    test/
      setup.ts              fails a test during which Vue or Rio warns
      vrt.ts                shared setup for the screenshot tests
      scroll.ts             a box whose content scrolls, for the components that move with it; the root's and the body's styles of an app's layout, and the document's scroll
      bottom-bar-layouts.ts a navigation bar's or a docked toolbar's tests in an app's layouts, for both
      accent.ts             a theme with a static color, for the tests of a component's `color`
      events.ts             the events that leave an overlay, for the components that stop them
      focus-ring.ts         a focus ring drawn on another element than the focused one
      forced-colors.ts      the system's colors in place of the page's, as in Windows' contrast themes, and a system color's value
      swipe.ts              a finger, or a mouse, swiping across an element, and a trackpad's sideways scroll over it, for the components that swipe
      clock.ts              time that goes by only as a test says, for the tests of what comes after a while
      motion.ts             the page's motion held part way, or brought to its end at once, for the tests of how something looks on its way, or there
      press.ts              the button a press at a point reaches, and whole pixels just past an edge, for the tests of press targets
      fontsource.d.ts       the types of the fonts' per-weight stylesheets
      NavigationRailApp.vue an app's modal navigation rail from a template, its content with template refs and `v-memo`, for the rail's tests
    contract.test.ts        every component against core's skeletons (see Testing)
    exports.test.ts         what the index passes on from core and tokens, and the docs' examples importing from it alone
    exports.node.test.ts    the types the index passes on from core and tokens, as TypeScript reads the sources, in Node
    props.node.test.ts      each component's props as Vue's compiler reads their types, in Node
    density.test.ts         each component's sizes at every step of the density scale, and where a density stops
    density.vrt.test.ts     the density scale's four steps, a row each
    accent.vrt.test.ts      the components that take a `color`, in tertiary and error beside the spec's
    accent.test.ts          the colors each component's parts take from a `color`
    forced-colors.test.ts   what is selected, today, and what is out of reach, in the system's colors of forced colors mode
    attrs.test.ts           the app's attributes and a part's, merged on each element that takes both (see Core output)
    detach.test.ts          the DOM behaviors' detach, reporting what they measured as gone
    flex.test.ts            the components of a fixed size keeping it in an app's flex boxes, beside long content
    stylesheets.test.ts     the base stylesheets each component imports, for the variables it reads
    menu/                   a component family keeps its parts together
      Menu.vue
      MenuItem.vue
      SubMenu.vue           an item and the submenu it opens
      MenuGroup.vue
      MenuDivider.vue
      context.ts            the key under which a menu or submenu provides itself, core's MenuContext; the menu's language and messages for its items' badges
    index.ts
    browser.ts              the browser build's entry: index.ts, and RioComponents (see Browser build)
  testing/src/              private, shared by the adapters' tests
    contract.ts             expectSkeleton and findPart, for the contract tests
    index.ts
```

- Inside a folder, the main file is named after the folder (`switch/switch.ts`, `color/color.ts`).
- Don't add `index.ts` barrels inside folders. Each package has exactly one, at `src/index.ts`.

## File naming

- TypeScript and CSS files use kebab-case.
- Vue SFCs use PascalCase without the `Rio` prefix (`Switch.vue`). They are exported with the prefix (`RioSwitch`).
- Each adapter otherwise names its files the way its framework does: a React adapter's components would be PascalCase too (`Button.tsx`).
- Tests sit next to the code they test: `switch.ts` → `switch.test.ts`.

## Public API

- Each package's only entry point is `src/index.ts`. The `exports` field in `package.json` blocks deep imports.
- **The index names each export**, never `export *`: a module exports what its neighbors in the package use too, helpers and the hooks its tests read, and only what the index names is public. A new export becomes public as it is added there, a choice made on purpose.
- Exception: `@rio-m3e/styles` exposes CSS files one by one, including those in `base/` (`@rio-m3e/styles/switch.css`, `@rio-m3e/styles/base/ripple.css`).
- Exception: `@rio-m3e/vue` passes on two of them, `@rio-m3e/vue/reset.css` and `@rio-m3e/vue/tailwind.css` (see Cascade layers). An app imports the first from JavaScript, so its export names a declaration (`css.d.ts`), which TypeScript needs to import a stylesheet, and the package's `sideEffects` names its CSS, as webpack drops an import the package says has no side effects. No JavaScript is on that list, so an unused component is still tree-shaken. `exports.test.ts` checks both.
- Exception: `@rio-m3e/vue`'s browser build, `dist/browser/`, which pages load as files rather than through `exports` (see Browser build).
- Inside the workspace, the `@rio-m3e/source` export condition points TypeScript and Vite at `src/` instead of `dist/`, so changes show up without a rebuild.
- A component's DOM behavior, `attach<Component>`, takes `<Component>DomOptions` and gives back a `<Component>DomHandle`, apart from its API's `<Component>Options` (`attachSwitchHandle`, `SwitchHandleDomOptions`, `SwitchHandleDomHandle`). A primitive's are `<Primitive>Options` and `<Primitive>Handle` (`attachRipple`, `RippleOptions`, `RippleHandle`).

## Browser build

A page without a bundler can't follow the imports the packages are built for: a browser imports no CSS from JavaScript, and resolves no package name without an import map. So `@rio-m3e/vue` also builds `dist/browser/`, for pages that load it as files, as from a CDN (`docs/intro/without-a-bundler.md`). `packages/vue/tsdown.config.ts` builds it beside the bundler build:

- **One file with the whole library**, from `src/browser.ts`: `rio-vue.js`, an ES module for an import map, and `rio-vue.global.js`, a script that sets the `RioVue` global. `core` and `tokens` are bundled in, and exported whole as `core` and `tokens`, for what the page can't import without a bundler; Vue isn't, so the page's own Vue runs Rio. The packages bundled in are listed by name (`deps.alwaysBundle`), and anything else left outside but Vue fails the build (`deps.onlyImport`): a package `@rio-m3e/vue` starts to depend on, as `packages/shared` would be, goes on the list. The package's `unpkg` and `jsdelivr` fields point at the global script, as Vue's do.
- **One stylesheet**, `rio-vue.css`: the CSS the components import, which the browser build's JavaScript leaves out. The bundler build writes it as it finishes, following its own modules' imports in the order a browser evaluates them, so the stylesheets keep the order a bundler gives an app that imports the whole library. That order matters wherever two of them set the same property on an element at the same specificity, in the same layer. The order of the layers (`base/layers.css`) comes once, first, in place of each stylesheet's `@import` of it, which would point nowhere in the joined file and come after rules; any other `@import` fails the build.
- **`RioComponents`** registers every component and `v-ripple` by name, for templates written in the page's HTML. It lives only in `src/browser.ts`: in `index.ts` it would pull every component into every bundled app. It registers every value `index.ts` exports under a name of `Rio` and a capital, so only components take such names; helpers and constants don't (`createRio`, `iconsKey`).
- A new component needs nothing more: `index.ts` exports it, and the browser build follows.
- `pnpm test:browser-build`, after `pnpm build`, loads both forms the way such a page does and fails on any error, on a missing stylesheet, theme, reset, or utility classes, on `rio-vue.css` not beginning with the order of the layers or holding an `@import`, on a component that doesn't respond, or on `core` and `tokens` out of reach (`scripts/check-browser-build.mjs`). CI runs it after the build.

## Cascade layers

Rio's CSS is in cascade layers, so an app's own styles outside them win over it whatever their specificity, and an app's layers placed after Rio's do too, as Tailwind's utilities.

- **Five layers under `rio`, in this order**: `rio.reset`, the page's reset; `rio.theme`, the page's theme, which `createRio` writes (`createPageCss`, `attachThemeSheet`), the default theme in `rio.theme.default` inside it, beneath a theme the page writes itself; `rio.base`, the stylesheets in `styles/src/base/`; `rio.components`, every other stylesheet, `theme-provider.css` included; and `rio.utilities`, the utility classes, which `createRio` writes with the theme. A component's stylesheet refines what a base one sets, often at the same specificity, as a FAB's state layer and ripple reaching over its border, so `rio.base` comes first whatever the specificity.
- **The order is declared once, in `styles/src/base/layers.css`**: `@layer rio.reset, rio.theme, rio.base, rio.components, rio.utilities;` (`RIO_LAYER_ORDER` in `tokens`), and nothing else. **Every other stylesheet imports it first**, after its header comment (`@import './base/layers.css';`, or `./layers.css` in `base/`), since any of them can load first. A bundler that keeps one copy of an imported file, as webpack, puts it before the first stylesheet that imports it; one that inlines each import, as Vite, puts it at the top of each. Either way, no stylesheet's blocks come before the order. A statement written in every stylesheet doesn't hold under the first kind: a minifier that keeps only the last of identical statements, as Vue CLI's, leaves it after the first blocks, whose layers then come first. Then each stylesheet puts every rule in its one layer's block. `@property` stays outside any layer, at the top. `styles.test.ts` checks all of it.
- **Stylesheets of components keep their order among themselves** from how they are imported, as `rio-vue.css` keeps it (see Browser build), and settle the rest by specificity. `:where()` is for that order among Rio's own rules, as a disabled or pressed state over a variant, not for apps.
- **A component's icon slot gives way to an icon's own size.** It sizes what is in its box as `X > :is(svg, img, :where(.rio-icon))`, as specific as an element in a class, so `.rio-icon[data-sized]` (`icon.css`) wins over it; a box with a size of its own fits such an icon, after its other sizes, with `X:has(> .rio-icon[data-sized]) { inline-size: auto; block-size: auto; }`. `styles.test.ts` checks both.
- **A layer takes its place where it is first declared**, so a page puts `rio` among its own layers by declaring their order before any of Rio's stylesheets loads; with Tailwind, `@layer theme, base, rio, components, utilities;`, which `tailwind.css` declares. Declared first, `rio` would sit beneath a reset in a later layer, as Tailwind's `base`, which would win over it. The docs site declares `@layer __vitepress_base, rio;` first, for VitePress's reset (`docs/.vitepress/theme/layers.css`).
- **An `!important` in a layer** wins over one outside any layer, and over inline styles without `!important`. Rio's three mean to: the overflow menu's hidden items (`base/overflow.css`), reduced motion's spatial durations (`base/reduced-motion.css`), and an icon font's glyph, which the icon's box sizes, over the font's own class, as Material Symbols' `font-size: 24px` (`icon.css`).
- **A theme for a part of the page stays inline** (`createThemeStyle`, `attachTheme`), over the page's own styles, as it is the app's.
- **A bar sticky at the bottom of what scrolls moves through its inline `bottom`** (`createStickyMove` in `primitives/bar-placement`), as the app's own inset outside a layer would win over a rule of Rio's. It moves from the app's inset, one the app writes as it moves included, and puts the app's back.
- **The reset takes the margin and the padding off `html` and `body`, and nothing else**: no `box-sizing`, colors, or typeface, which are the app's. It is off unless the app asks for it, by `createRio({ reset: true })`, which writes it in the page's stylesheet, so a server's page has it too (`rio.css`), or by importing `reset.css`; a page without a bundler takes the option, as a browser can't resolve the import. No component imports it, and `rio-vue.css` leaves it out. The two are the same rule, which `styles.test.ts` checks. In `rio.reset`, it loses to the app's styles outside any layer and in a layer after `rio`, and wins over those in a layer before `rio`, such as a reset layer of the app's or Tailwind's `base`, so an app that sets the body's margin or padding there leaves it off.
- **The utility classes are for the app's own elements**, so an app writes fewer styles for its static parts: `typography-*` (the font and the letter spacing), `elevation-*` (the shadow), `rounded-*` (the corners), `bg-*` (a background and the color of what is on it), and `text-*` (the text color), each step of the tokens' scales, or each color, by its full name, without Rio's prefix (`typography-headline-medium`, `elevation-1`, `rounded-medium`, `bg-primary-container`). They are off unless the app asks for them, all or by what they set (`createRio({ utilities: { typography: true } })`), which writes them in the page's stylesheet, so a server's page has them too. `true` is every one, those added later included. They come from the lists in `tokens`, so no stylesheet in `styles` has them.
  - **A background class sets its text color too** (`bg-primary-container` with `on-primary-container`). This is Rio's decision, after the spec's "apply colors only in the intended pairs or layering orders". A surface brings `on-surface`, and a fixed dim color brings its fixed color's, as in the spec's diagram of the roles. Every `bg-*` comes before every `text-*`, the theme's static colors included, so a `text-*` on the same element wins. A role that is always the color of another has no class (`background`, `on-background`, `surface-variant`), nor does one that is neither a background with a color on it nor a text color; `utilities.test.ts` lists them, so a new role has to go in one list or the other.
  - **On a component they aren't recommended.** This is Rio's decision; the spec says it of the shadow alone: "Avoid changing the default elevation of Material components." Two rules hold for a component that has them: a utility class may win over what its `variant`, `shape`, `size`, and `color` give it, in every state, and the app's own styles, in a stylesheet or inline, win over those and over the utility classes. So a component doesn't write a font, a letter spacing, a shadow, corners, a background, or a text color inline.
- **`styles/src/tailwind.css`** maps Rio's variables to Tailwind CSS 4's theme in `@theme inline`, so Tailwind's utilities read Rio's variables where they are used, under a theme provider too. It isn't one of Rio's stylesheets: no component imports it, and `rio-vue.css` leaves it out. Its names come from Rio's variables, without `rio-` and with Tailwind's namespace in place of Rio's (`--rio-color-on-primary` → `--color-on-primary`); `styles.test.ts` checks it against the tokens' lists. Each adapter passes it on for an app that installs the adapter alone, as `@rio-m3e/vue/tailwind.css` does, and `reset.css` with it.

## Core output

How `core` hands a component's markup to the adapters. The stylesheets depend on that markup, so it is a contract: every adapter has to produce the same thing. Keeping it in `core` means a new adapter is a thin layer, not a second copy of the markup.

- **Parts.** A component's `core` API returns one attribute bundle for each part of its markup: the root, and parts such as `touch`, `icon`, and `label`. A part is named after the element in its class (`rio-button__icon` is `icon`). Elements of one look may share a class and still be told apart by their parts' names, as the date picker's `monthButton` and `yearButton`, both `rio-date-picker__menu-button`, or the time picker's `am` and `pm`, both `rio-time-picker__period-button`.
- **Classes come from `core`.** Each bundle includes the part's `class`, so the class names the stylesheet selects on are written once, in `core`. The utility classes aren't a component's: an app writes them itself, and `tokens` has their names (see Cascade layers).
  - A component's own DOM behavior finds its elements by the same classes, through a constant beside the parts that both read (`LIST_ITEM_CLASS`, `TIME_PICKER_CLASS`), so the two can't drift apart. Another component's element, as the FAB a snackbar keeps clear of, it finds by that component's class as written, which the other's stylesheet selects on too.
- **Adapters render the skeleton that `core` defines** (see below): the elements, how they nest, and where content goes are all in `core`. Whether an optional part renders (`showsIcon()`) and which content fills it (`showsSelectedIcon()`) are `core`'s calls too; the adapter only wires them to its conditional rendering (`v-if` in Vue) and puts its slots or children where the skeleton says.
  - **Content that stays for the closing motion**: a component that renders its content only while open, as a dialog, a modal sheet, or a date picker's dialog, takes `shown`, which the adapter keeps from opening until the closing motion ends (`onClosed`; `useShownWhileOpen` in Vue). `core` decides from it and `open` what renders (`showsContent()`), which its skeleton names in `when`.
- **Controls inside a component come from `core` as data.** A button a component holds, which the adapter renders with its own button component, as a dialog's close button or a date picker's OK, is an `InnerButton` (`parts.ts`): its label, its variant, its icon's alias, and any attributes besides (`attrs`), as a navigation rail's menu button's `aria-expanded`. A calendar's arrows (`arrow(name)`) are `InnerButton`s too, with whether each can be used and how far it turns the calendar, and so is a time picker's mode button (`modeButton()`), with whether it can be used; its scroll fields (`scrollField(field)`) give their props likewise. The icons a component's slots show by default, which no state changes, are a constant beside it instead (`CHIP_ICON`, `SELECT_ICON`), by slot.
- **Ids are made from one.** A component whose parts point at each other takes one `id`, unique in the document, which the adapter makes (`useId` in Vue); `core` makes each part's from it with a suffix, as `-headline` or `-label`. An id of the app's that stays on its element, as a text field's input's, comes as `appId`.
- **Bundles are HTML attributes**, as `setAttribute` would take them:
  - Names are HTML attribute names: `class`, `tabindex`, `aria-pressed`, `data-variant`. Never a framework's spelling, such as `className` or `tabIndex`.
  - Values are strings, or `undefined` to leave the attribute out. Boolean HTML attributes, such as `disabled`, are `''` when on and `undefined` when off. ARIA states are `'true'` and `'false'`.
  - `style` carries only Rio's own custom properties, as `name: value` declarations separated by `;` (the time picker's `--rio-time-picker-angle`, the accent variables below), for values the stylesheet can't select on. A part writes it with `partStyle` (`utils/style.ts`) from an object of the properties, leaving out those without a value, so properties from different places, as a slider's value and its accent, join with a spread: `partStyle({ '--rio-slider-value': 0.5, ...accentVars(color) })`.
- **A component's `color` reaches the stylesheet as four accent variables.** `accentVars` (`accent/accent.ts`, not exported) gives `--rio-accent`, `--rio-on-accent`, `--rio-accent-container`, and `--rio-on-accent-container` for the root's `style`, each the named color's role in the theme. Only the theme's names get there: `primary`, `secondary`, `tertiary`, `error`, or a static color's, by the rule `staticColorVars` in `tokens` names them by, which `accent.test.ts` checks against it. A button or a button group passes `{ button: true }`, which adds `--rio-button-accent` and `--rio-button-on-accent`: a button reads them where it puts a color in a place the spec has neutral, as an outlined button's label, so a color inherited from another component around it, as a date picker, doesn't reach those places.
  - A stylesheet draws the roles the spec gives as primary or secondary through them, with the spec's role as the fallback: `var(--rio-accent, var(--rio-color-primary))` for the main color, `var(--rio-accent-container, var(--rio-color-secondary-container))` for a container. Neutral roles, as a surface container, and the disabled colors stay the spec's, and so does a role that tells one state from another, as an unselected standard toggle's icon, which would otherwise look selected. The exception, Rio's choice, is an active list item with a `color`: a neutral icon hardly shows on that color's container, 1.4:1 on tertiary's in the dark where the spec asks for 3:1, so a standard toggle beside its action is in the color of the item's text, on or off, and its selected icon, the filled one the spec has for it, tells the two apart. A name the theme doesn't have leaves the spec's colors, as its variable is undefined.
  - The elements inside inherit them, so a group's color reaches its buttons, and one with a `color` of its own sets them again. A variable a container sets for the components inside it, as the toolbar's `--rio-button-*-color`, or an active list item's `--rio-control-unselected-color` for a checkbox or a radio button that is off, comes after the accent in the fallback, so a component's own color wins over it, and goes back to `initial` in the popovers and dialogs inside the container. It never sets a theme's role again, which would have no value to go back to there. A variable the app sets on a component for its own color, as `--rio-progress-color`, comes before the accent: the app chose that color for that component. A container with colors of its own, as the toolbar, sets the four back to `initial` on itself, so an accent from outside it doesn't win over its colors: the nearer one wins.
  - `base/accent.css` sets the four back to `initial` in popovers and dialogs, so an overlay opened inside a colored component starts from the theme's colors. A component importing a stylesheet that reads them imports it too, as `vue/src/stylesheets.test.ts` checks.
- **A component's `density` reaches the stylesheet as `--rio-density`.** `densityVars` (`density/density.ts`, not exported) gives it for the root's `style`, and nothing without a `density`, so the component takes the one around it: the elements inside inherit it, and an app sets it on any element for the components inside. `base/density.css` registers it as an integer, so another value is left out, and the element keeps the density around it; a component importing a stylesheet that reads it imports that too, as `vue/src/stylesheets.test.ts` checks.
  - A stylesheet clamps it to its own range in a private variable, `--_density: clamp(-3, var(--rio-density, 0), 0)`, with -2 or -1 where what the component holds stops fitting, and works it into `calc()`, 4px a step: `calc(48px + 4px * var(--_density))`. The press target gets smaller with it (below).
  - Dialogs, snackbars, date pickers' calendars, time pickers, and menus set it back to 0, in `:where()` in their own stylesheets, so a density from around them stops there and one set inside still wins, as a menu's own on its root; so do the places a component lays icon buttons out in at their default size, as a text field's icon places, an app bar, or a toolbar.
- **A component of a fixed size keeps it in an app's flex box.** A `block-size` alone is only where shrinking starts from: beside content with `flex: auto`, the component shrinks toward what it holds. One whose length is the app's or its content's, as a button, a slider, or a toolbar, repeats the fixed size as its `min-block-size` (`min-inline-size` when vertical), so its length can still shrink. One fixed both ways, as an icon button or a FAB, takes `flex-shrink: 0`. `packages/vue/src/flex.test.ts` holds them to it.
- **A press target is at least 48px each way, and only density takes it lower, 4px a step.** What shows bigger takes presses at its own size; what shows smaller, as far as `--rio-target-size`, 48px by default, less the density's steps: 48, 44, 40, and 36px from density 0 to -3. An input over a checkbox, a radio button, or a switch is `max(100%, calc(var(--rio-target-size) + 4px * var(--_density)))` (a switch's track in place of `100%`), and a `touch` part the same, but with the variable taken as 48px at most, as `base/touch-target.css` has it.
  - **The variable is the least a target may be, not a size to turn up.** It is lowered where something around takes the presses (below). Turned up, it changes only a checkbox, a radio button, and a switch, which lay out in it. The spaces between the other components, and a calendar's 48px cells, leave room for no more, and bigger targets would take each other's presses.
  - **Size changes what shows, never the target.** It is the app's choice, for emphasis, so it doesn't make a component harder to press: an extra-small button, 32px tall, takes presses 48px tall. Space around it makes up the difference, 48px less its height at density 0: 16px between stacked extra-small buttons or a chip set's rows, 8px between small buttons, and none from medium up.
  - **Density changes both, and not that space.** No component sets one by default: an app offers it, and people opt in. What shows and the target shrink together, so targets that meet at density 0 don't overlap at any other. If the target stayed at 48px, it would reach over the next component, and take the presses on its edge.
  - The target goes by the component's own `--_density`, so it stops where that range does, as at -2 for a switch, not where the size does: an extra-small button is 24px tall at -2 and at -3, and its target goes from 40px to 36px. A component without density, as a time picker's AM and PM, keeps the whole 48px. It sets `--_density: 0` where it renders a `touch` part: a private variable is inherited like any other, and it would take that of a component around it.
  - A checkbox, a radio button, and a switch lay out in the target's room, so stacked ones need no space between them. A button, an icon button, and a chip lay out at the size that shows, and their `touch` parts reach past it.
  - A tab, a menu item's row, a list item, and a text field's container are at least as tall as the target at every step, so none reaches above or below itself, and a scrolling row of tabs or a text area, which clips what does, cuts off none of its own. At -3, a text area of one 24px line, without a label inside it, is 44px tall, and cuts 2px off the top and the bottom of a 48px target inside it, as an icon button's.
  - A slider and a bottom sheet's drag handle have no density, and keep 48px of their own, without the variable. A list item's reorder handle has 48px of its own too, and takes the list's density: an item is 44px tall at -3, where 48px would reach into the next one's.
  - A list box sets `--rio-target-size` to 0 in its options' leading and trailing places, whose controls take no presses, so they lay out at their own size. `base/target-size.css` registers it as a length, so another value is left out; a component importing a stylesheet that reads it imports that too, as `vue/src/stylesheets.test.ts` checks.
  > **Deviation from a recommendation.** The spec's [density page](https://m3.material.io/foundations/layout/grids-spacing/density) says "Accessible targets should retain a minimum of 48x48dp, even if the visual element, such as an icon, is smaller." Rio keeps to it at density 0, at every size, but not once a person chooses a denser layout, which the page leaves room for: "Don't apply component scaling by default if it would result in a target below 48x48 CSS pixels", and "People should be able to opt in to dense layouts and components." 48px targets that don't overlap are 48px apart, however small what shows gets, so the layout would get no denser. [MDC Web](https://github.com/material-components/material-components-web/blob/6ceadb81df508ac08ab007c52c4d3dc1d811cc15/packages/mdc-density/README.md), Material's M2 web library, lets go of its touch targets with density too, as people opt in to it. The controls an app sets density with stay at 0, as the page asks: "To ensure density settings can be easily reverted, settings interactions must use default target sizes (48x48 CSS pixels)."
- **State attributes are written by how many states they have.** Stylesheets select on these, so the spelling is part of the contract, and primitives follow it too.
  - Two states (on or off): present as `''`, or absent. `data-pressed`, `data-dragging`, `data-icon`, `data-ripple`, `data-corner-morph`, and `data-selected` on a checkbox, a radio button, a switch, or a filter or input chip.
  - Three states (doesn't apply, off, on): absent, `'false'`, or `'true'`, like `aria-pressed`. `data-selected` is absent on a button that isn't a toggle and `'false'` on a toggle that is off, which the filled toggle needs for its own off colors. A select's option, which has two, spells it as a menu item does, `'true'` or `'false'`, as it wears the menu item's stylesheet.
  - More values: the value itself. `data-variant`, `data-size`, `data-shape`, `data-width`.
- **A disabled look comes from the browser too.** `data-disabled` says what the component's own props do. A disabled `<fieldset>` around a component disables the native control in it with no prop changed, so a disabled rule matches either: `.rio-slider:is([data-disabled], :where(:has(> .rio-slider__input:disabled)))`, with the native one in `:where()`, which leaves the rule as specific as it was. A checkbox, a radio button, or a switch in an option leaves that one out (`:not([role='option'] *)`): it draws the option's state, and a `<fieldset>` leaves an option on. Nothing in JavaScript follows it for the look, so a server's page is right before it runs, and no color moves as a component mounts.
  - What a control that is a `<div>` does, which the browser doesn't stop, `core` stops: a select, a scroll field, and a date picker's calendar take `fieldsetDisabled`, which an adapter gives them from `attachFieldset`. The `data-disabled` of a select and a scroll field leaves it out, as the stylesheet sees it by itself.
  - `vue/src/fieldset/fieldset.test.ts` holds every component with a `disabled` or a value to it. A new one goes in its table, or in its list of those left as they are, with the reason. `styles.test.ts` holds every rule on `data-disabled` to the native half.
- **Events stay out of the bundles.** `core` exposes named handlers, such as `handleClick`. Each adapter wires them in its own syntax (`@click`, `onClick`, `on:click`).
  - A handler takes any event it can cancel (`CancelableEvent`, which only needs `preventDefault()`): a DOM event, or a framework's own, such as React's synthetic events. `core` hands the same event back where it reports one (`onClick(event)`), so the components are generic over the event's type, with `MouseEvent` as the default, and the app gets its framework's event.
- **Callbacks to the adapter are named by what they report: `onChange` for state, the event's name for anything else.** A request to change the state the adapter owns is `onChange`, with the requested value, which the adapter may or may not accept: the `selected` of the button, the icon button, and the switch, and the button group's selection. Anything else gets its own name, such as the button's `onClick`. The adapter maps `onChange` to its framework's way of reporting state, such as `update:modelValue` for `v-model` in Vue (see Vue models).
  - A component that owns more than one state keeps `onChange` for its main value and names the others `on<State>Change`: a menu would have `onChange` for its selection and `onOpenChange` for whether it is open. In Vue they become `v-model` and `v-model:open`.
- **One normalize function per adapter** turns a bundle into its framework's props. For Vue it changes nothing, since `v-bind` takes HTML attributes as they are. A React adapter would map `class` to `className`, `tabindex` to `tabIndex`, `style` to an object, and `''` booleans to `true`. How an adapter reads a bundle is its own business; only the bundle's shape is fixed.
- **The app's attributes and a part's meet in `mergePartAttrs`**, wherever an adapter passes the app's attributes to an element of the component's own, such as a text field's input. A part's `undefined` means Rio sets nothing there, not that the app's value goes, so the app's value stays. A value the part sets wins, except in an id list (`aria-describedby`, `aria-labelledby`, ...), where the app's ids come first and the part's follow: an app's own description of an input and Rio's supporting text both reach assistive technology. In `aria-labelledby` the names add up too: an app's own label and Rio's `label` make one name. `class` and `style` are merged the framework's way. `packages/vue/src/attrs.test.ts` holds every such component to it.
  - On a component's root, the framework's own way of passing attributes on applies instead. In Vue, its fallthrough lets the app's values win there, Rio's included, id lists too: an app's `aria-labelledby` on a dialog replaces the headline's id rather than adding to it.
- **Text a component shows comes from `core`'s message tables** (`locale/messages/`), in the language the adapter resolves: the component's own `locale`, or one provided the framework's way (in Vue, `RioLocaleProvider` and `createRio`, through `provide`; in React, a context), with `resolveLocale` filling in the rest. The app's own tables and fallback language reach `messagesFor` the same way. A provider inside gives its tables with the options around it as their `outer`, rather than merging the two, and `messagesFor` lays them over one another: the inner ones win whichever tag they are for, and the language's own, wherever they are, go over the fallback's. A component's `messages` prop replaces any of its text. Dates and numbers go through `Intl` in the same language. See `docs/intro/localization.md`.
- **A value the types allow but the component can't take is warned of in the console**, from `core`, so every adapter's app hears of it: `console.warn`, with `[Rio] ` first, naming the prop, the value, and what the component takes instead, as a bottom sheet's `detent` of the other variant. Once as the value comes, not on each read: `core` reads its props on every render. In every build, as Rio has no development build of its own to keep them to, as Vue's warnings are. Only the app's mistake warns: a value the component can't take for now, because of what the page lays out, as a height a short sheet doesn't have, falls back without a word.
- **Why HTML**: HTML attributes are the DOM standard rather than any framework's convention, so `core` stays framework-neutral, and each adapter's normalize function absorbs the differences.

For example, `createButton` returns `parts.root()`, `parts.touch()`, `parts.icon()`, and `parts.label()`, plus `showsIcon()`. The adapter tells `core` what content it has through `content` (`{ icon: true }` when the icon slot is filled), because only the adapter can see its slots or children; `core` turns that into attributes such as the switch's `data-icon`.

Each component also exports its **skeleton** (`buttonSkeleton`, a `PartNode` tree): which part sits inside which, what element each one is, which render only on a decision such as `showsIcon`, and which hold content. It is the machine-readable form of the contract, which the contract tests check every adapter against (see Testing). When the props change which element a part is, the component exports a skeleton for each, and a decision that says which applies: a button with `href` is `buttonLinkSkeleton`, an `<a>`, while `isLink()` is true. The API's `skeleton()` is that decision: it gives the skeleton that applies, as the props and content now are, which the contract tests check the adapter's markup against. The component's name comes first in a skeleton's name, then the variant's (`buttonLinkSkeleton`, `dialogFullScreenSkeleton`).

## Adapters

How an adapter turns `core`'s API into components.

- **An adapter holds only what its framework needs.** If a second adapter would have to write the same code again (DOM work, a default, a type), it belongs in `core`, or in `tokens` for the theme.
- **A group's rules for its items are `core`'s.** An item's `create*` takes the group around it, as the adapter finds it (in Vue, by `inject`), or none: a button's `group`, a filter or an input chip's `set`, a radio button's `group`, a list item's `list`, a navigation destination's `bar` or `rail`, a menu item's `menu`, a carousel item's `carousel`. `core` fills in what the group gives, as its size or its `disabled`, decides what the group keeps, as the selection, and what an item does on its own. The group's API is what the adapter provides (`ButtonGroupContext`, `ChipSetContext`, `RadioGroupContext`, `ListContext`, `MenuContext`).
- **Defaults live in `core`.** Adapters declare props without defaults, and `core` fills in whatever is still undefined. Every component with defaults (`switchDefaults`, `sliderDefaults`, ...) reads its props through `resolveProps` (`utils/object.ts`), which takes a prop passed as `undefined` as its default. Vue passes an absent string prop that way, and so does an adapter that hands on a prop the app left out, as a React one would. That leaves room for a button group to supply the size or shape a button didn't set. In Vue, list each prop twice (in the destructuring and in the getter passed to `core`) and end the getter with `satisfies Record<keyof ButtonProps, unknown>`, so a prop missing from the getter fails the build instead of silently disappearing. Components that share a composable, as the time pickers' `useTimePicker`, pass it their props whole, and the composable's getter ends with the `satisfies`.
  - A prop only a DOM behavior reads is in `*Props` too, though `create*` doesn't read it, so its type and its default are every adapter's: a model such as a dialog's `open`, which the adapter owns and hands to `attachDialog`'s `sync` (its default, `dialogDefaults.open`, is the model's), or the snackbar host's `shortcut`, which it passes to `attachSnackbarHost`.
  - One catch: Vue turns an absent boolean prop into `false`. That is harmless while every boolean default in `core` is `false`. A boolean whose default is `true` needs `= undefined` in the destructuring, which stops the cast and lets `core`'s default through.
- **A Vue component attaches its DOM behaviors with `useAttached`** (`attach/attach.ts`): an `attach*` on an element of its template, attached once the element is in the page, again on another, as one a `v-if` swaps in, detached as it goes, with what each render asks of the handle (`afterRender`, as its `sync()` or `update()`), and a getter of the handle for the rest, as a `watch` of `open` that calls `sync(open)` after the render. `attach` gets the handle of the element it replaces, detached, for a behavior that takes over from it, as a sheet's between its standard and modal elements (`from`). A behavior that follows more than the component's renders, as the overflow host's items registering, and one on two elements, either of which may be replaced, as `useRipple`'s presses on one that ripple on another (`ripple/ripple.ts`), wire it themselves.
- **A Vue component binds its state with `v-model`**, by the rules in Vue models, below.
- **A Vue component types the attributes it passes on**, for an app with `strictTemplates`. Rio builds with vue-tsc's `fallthroughAttributes`, so a component whose single root takes them has that element's in its declarations. One that passes them to an element inside, merging them with its parts' in `mergePartAttrs`, or whose root is one tag or another, adds `ElementAttrs`, `ActionAttrs`, `ControlAttrs`, or `FieldAttrs` (`attrs/attrs.ts`) to its props with `/* @vue-ignore */`, which keeps them out of its runtime props, so they still fall through, as `attrs/attrs.test.ts` checks. Vue's own element types are too large for TypeScript in a props type, so these are written out. `type-tests/attrs.vue` holds every component to it. One that passes them on to a component of its own binds them from `useAttrs()`, not `$attrs`: given `$attrs` in the template, vue-tsc types the inner component's props as attributes an app may give the outer one.
- **A prop that takes a boolean or one of a list's values names the values' type**: `Extract<(typeof LIST_ITEM_DIVIDERS)[number], string>`, in `core`. Vue's compiler makes a prop's runtime type of its TypeScript one, and can't tell what `(typeof LIST_ITEM_DIVIDERS)[number]` holds. Alone, such a prop goes unchecked, but beside a boolean the published build would take it for a boolean alone, and Vue would warn of each string in an app under development. The sources, which the tests and the playground read, don't warn, so `props.node.test.ts` looks for such props. The boolean comes first in the type (`boolean | ListItemDivider`), or the prop written alone, as `divider`, would be an empty string, not `true`; the test looks for that too.
- **Each adapter decides what belongs to its framework**: the framework versions it supports (its `peerDependencies`), how state and its callbacks are named in the framework's idiom (Vue's `v-model` and `v-model:open`; in React, a controlled `selected` with `onSelectedChange`), and its file names (see File naming). Within one adapter, every component follows the same naming.
- **An adapter passes on what an app uses beside its components**, from `core` and `tokens`, so an app imports from the adapter alone: an app with pnpm can't import a package it didn't install itself. That is the values the components take and report, each prop's list of values and its type (`FAB_VARIANTS`, `FabVariant`), and the types of models, events, and `messages` (`SelectSelected`, `DialogCancelEvent`, `SnackbarRequest`, `DatePickerMessages`); icons; breakpoints; the shape library; springs and reduced motion, for components of the app's own (`attachSpringProperty`, `createSpring`, `readSpringParams`, `prefersReducedMotion`); and the theme's types, variables, values, and colors (`SchemeVariant`, `colorVar`, `getMotionCurve`, `createThemeCss`, `sourceColorsFromImage`). Not what an adapter is built from: `create*` and `attach*`, but for the shape library's `createMorph`, the springs' `createSpring` and `attachSpringProperty`, and the theme's `createColorScheme`, `createStaticColors`, and `createThemeCss`; parts, skeletons, `*Props`, `*Api`, `*Defaults`, and handles, but for `SpringPropertyHandle`; and what writes a theme (`attachTheme`, `attachThemeSheet`, `createPageCss`, `outerThemeOptions`, `createThemeVariables`, `createThemeStyle`, `nestThemeOptions`), which the adapter's own `createRio` and theme provider do. Vue's `index.ts` names each. `exports.test.ts` holds it to that: of `core`'s and `tokens`' values it lets through only lists of values, and the few records and the functions it names as an app's, and each of their constants is passed on or named as kept, so a new one is a choice made twice. It holds the docs' examples to importing from `@rio-m3e/vue` alone. Of their types, `exports.node.test.ts` holds it to the same choice by name: what is named as an adapter's (`create*`, `attach*`, `*Props`, `*Parts`, `*Api`, `*Options`, `*Handle`, and the like) stays out unless named there as an app's, as the shapes' and the springs' options and `SpringPropertyHandle` are, and each other type is passed on or named as kept. `type-tests/dist-exports.mjs`, in `pnpm typecheck:dist`, holds the built declarations to naming no type of Rio's that an app can't import from `@rio-m3e/vue`; the props and attributes a component spreads into its own, and the slots it takes, count by their members.
- **Rio's CSS variables fit the framework's `style` types.** Rio's public variables (`--rio-focus-ring-color`, `--rio-spring-targets`) go in `style`, as do a theme's, which a theme provider writes (`createThemeStyle`). Vue's `CSSProperties` takes any `--*` key already. React's leaves custom properties out on purpose and points to module augmentation, so a React adapter adds `--rio-*` keys, and only those, to React's `CSSProperties`; `@rio-m3e/tokens` stays free of any framework's types.

### Vue models

Which state a Vue component binds, and under which name:

- **`v-model`, without an argument, binds the component's value: what the person enters or chooses with it.** A text field's text, a slider's number, a date, a time, a selection, the active tab or destination, and whether a switch, a checkbox, a toggle button, a filter chip, or a `toggle` input chip is on. The prop is `modelValue` and the event `update:modelValue`, whatever core calls the value (`selected`, `active`, `value`). A component has one value at most; one without, as a dialog or a split button, has no `v-model`.
  - The date range picker binds its two ends apart, `v-model:start` and `v-model:end`: the app reads and sets each on its own, and the person can leave either unset. A range slider, whose two ends are always set, binds one `[number, number]`.
- **`v-model:<state>` binds every other state the person changes, under core's name for it**: `open`, `expanded`, `editing`, `invalid`, a bottom sheet's `detent`. Core reports each through `on<State>Change`, or through `onChange` where it is the component's only state, as the split button's `open`.
- **What the component only shows, and never asks to change, is a plain prop**, bound one way: a checkbox's `indeterminate`, a radio button's `selected` outside a group, `disabled`, `error`. A list item hands its state to the control it draws by the control's own name: a checkbox's or a switch's `modelValue`, a radio button's `selected`.
- **What the component keeps for itself, with no say for the app, isn't bound**: a chip set's tab stop, a submenu's `open`.

How every model behaves, the same in every component, as Vue's `defineModel` does:

- **Unbound, the component keeps the state itself**, from core's default, and reports each change through its event. Every component keeps its state without a binding; one the app changes from outside, as a menu's `open` from the app's trigger, still needs it there. A bottom sheet without `detent` opens at its lower height each time: the height the person left it at goes as it closes.
- **With the prop and its event**, `v-model` or `:open` with `@update:open`, the app holds the state: the component asks for a change, and shows the prop. A change the app turns down, by leaving the prop as it is, doesn't stick; an input that shows the state, as a checkbox's, is set back to it once the change has been handled. Only a request can be turned down: of the reasons an overlay closes (see Overlays), `'escape'`; the others arrive after it has closed, and the app follows them.
- **With the prop alone**, the prop sets the state, and the component's own changes show until the prop changes again. Setting the prop to the value it already has does nothing.
- **The event reports changes only**: asking for the value the model already has emits nothing. Core asks only for changes anyway, with one exception: a press on an indeterminate checkbox asks for checked whatever the value was, for the app to clear `indeterminate`, and the checkbox emits that itself.
- **Inside a group that keeps a selection, an item's own model gives way**: a button group decides its buttons' state, a chip set its filter and input chips'.

How a component declares them:

- **A value of the app's own type makes the component generic over it** (`generic="T extends NavigationRailValue"`): it declares `modelValue?: T`, `modelModifiers`, and `'update:modelValue': [value: T]`, so an app's ref of a narrower type, as `Ref<string>` or a union of literals, binds under `strictTemplates`, and the component reports a change as a value of that type, casting what core hands it, which is one of the app's values. Its props are an exported `Props<T>` interface above `defineOptions`, which the built declarations need to name `T`. It keeps the value with `useValueModel` (`model/model.ts`), not `defineModel`, whose event would add `undefined`. A value that can be cleared reports `undefined` as well, and its event says so: a single selection that can be turned off takes its `required` as a second parameter, `R`, and reports `SelectionChange<T, R>`. Vue can't give a prop typed by a type parameter alone a runtime type, so `required` is `R & boolean`, which keeps Vue's Boolean casting of a bare `required`.
- **Every other model is `defineModel`, with its default**, so its event has the model's own type: `defineModel<boolean>('open', { default: menuDefaults.open })`, `defineModel<string>({ default: searchDefaults.value })` for a search's query, `defineModel<string | undefined>()` for a value that can be cleared, as a date. The `default` is read from core's defaults, so it is set in one place (see Defaults live in `core`); `defineModel`'s options are hoisted out of `setup`, where an import can be read but a local can't. Where core keeps none, as the pickers' `open`, it is `false`, which Vue makes of an absent boolean anyway. A value that can't be cleared and has no default, as a slider's number, would get `undefined` in its event, so it is declared and kept with `useValueModel` too. So is a model whose event the component also emits itself, as the checkbox's: `defineModel` and `defineEmits` of the same event break the listener's type for the app.
- **Core reads the model, and its callbacks set it**: `selected: model.value` in the props getter, `onChange: (next) => (model.value = next)`. The model emits the event; the component doesn't, but for the checkbox's exception.
- `type-tests/v-model.vue` holds them to it, against the sources (`pnpm typecheck`) and the built declarations (`pnpm typecheck:dist`, after `pnpm build`).

## Primitives

A primitive is a DOM behavior that several components share, such as the press ripple. Primitives live in `core/src/primitives/`, each of one of three kinds:

- **What an adapter attaches itself**, as the ripple, a native checkbox kept in line (`attachCheckable`), whether a `<fieldset>` disables a control (`attachFieldset`), the corner morph, the overflow menu, and a swipe: public API, exported from `core/src/index.ts` for every adapter to use. So is what an adapter reads to render, as `inDocumentOrder`.
- **What a component is built from**, though no adapter attaches it: a floating element placed by an anchor (`attachAnchoredPosition`) and kept in the overlays' order (`attachOverlay`), a drag (`attachDrag`), a form putting its controls back (`attachFormReset`), springs (`attachSpringProperty`, `createSpring`, `solveSpring`, `readSpringParams`), the line's direction (`isRtl`), reduced motion (`prefersReducedMotion`), and the shape library. Public API too, for an app or a library that builds components of its own the way Rio does, as `foundations.md` presents them. An adapter passes on some of them as they are: the springs, but for `solveSpring`, reduced motion, and the shape library (see An adapter passes on what an app uses beside its components). For the others, an app installs `core` itself.
- **What only `core`'s own DOM behaviors use**, as the modal, with the page's scroll lock, a click on its scrim, and Tab going round it, which live in `primitives/modal/`: not exported, so they can change with the behaviors that use them. A behavior only one component uses stays in that component's folder (see below).

- **Behaviors inside one another settle which takes a press** (`drag/claim.ts`). Each that may take it enters it at `pointerdown`, which reaches the innermost first; one about to take it waits while one inside it, under the pointer, may still take it; and once one takes it, the others give it up. So what is inside an element comes before it, and it before what drags or scrolls around it. A behavior that tracks presses, and may sit inside or around another, enters them too.
- **Only behaviors that need JavaScript.** If CSS alone can do it, it belongs in `styles/src/base/` instead. The state layer and the focus ring turned out to be CSS-only; the ripple needs the press position, and the spring needs per-frame math.
- **Not every primitive attaches to an element.** `spring/` is math plus a value driver (`solveSpring`, `createSpring`), which element primitives such as `corner-morph/` build on. It still lives in `primitives/` because it exists to drive DOM animation. `shapes/` is math too: polygons and the morphs between them, which components draw. `typeahead/` is a search with a state of its own, the characters typed a moment ago, for the keys that move through a list, a menu, or a select's options.
- **DOM behavior that belongs to one component** stays in that component's folder in `core` (for example `switch/handle.ts`), built from primitives. It moves into `primitives/` once a second component needs it, like a shared helper.
- **Shape: `attachX(element)` returns `{ detach() }`.** It takes a real element, adds listeners or animations, and gives back a handle that undoes everything. Adapters attach on mount and detach before unmount.
- **State goes out through `data-*` attributes** on the element (`data-ripple`, `data-pressed`), so CSS can react without knowing about the JavaScript.
- **Visuals go in a paired base stylesheet**: `primitives/ripple/ripple.ts` pairs with `styles/src/base/ripple.css`. The primitive handles behavior, and the stylesheet handles appearance.
- **The stylesheet selects on the primitive's data attribute, not on a class** (`[data-ripple]`, not `.rio-ripple`). Vue rewrites `class` whenever a `:class` binding changes and would drop a class the primitive added, but it leaves attributes it doesn't own alone.
- **Adapters expose primitives in their framework's idiom.** In Vue, that's a directive (`vRipple` → `v-ripple`) that attaches on mount, detaches before unmount, and imports the paired stylesheet. A React adapter would use a hook instead.
- **Springs see their targets through a transition.** A stylesheet that declares a target for `attachSpringProperty` (directly, or through `attachCornerMorph`) does two things on the element:
  - It lists the target in `transition` as `<target> 1ms step-end`. While the element is rendered, the browser then reports every change of the target, whatever causes it: a state attribute, `:hover`, a theme variable on an ancestor, or the element's position among its siblings. A change made while it isn't rendered (`display: none`, or out of the document) makes no transition; the primitive catches up, without animating, when the element shows again. Without the transition, including when the app's CSS replaces the `transition` list, the spring never moves and the stylesheet's value shows.
  - It draws the animated property from the moving value, or else from the target, not from the expression behind it: `border-start-start-radius: var(--rio-corner-morph-start, var(--rio-corner-morph-start-target))`, not `var(--_radius)`. `step-end` holds the old value until the spring takes over, so the new value doesn't flash for a frame first.

  CSS can't add to a `transition` list, so components keep their spring targets in the public `--rio-spring-targets` and end their `transition` with `var(--rio-spring-targets)`. A stylesheet that springs more targets on an element extends the variable, as the split button's trailing button does, and an app that sets its own `transition` on one of these elements includes it. The variable is defined only on elements that spring, so it doesn't belong in a `transition` anywhere else: an undefined `var()` drops the whole declaration.

- **`attachSpringProperty` writes a variable inline, not the property** (`inlineVar`), and the stylesheet draws the property from it. An inline property would win over the app's own while it moves, and take the app's inline one off as it comes to rest. On an element that can hold another that springs the same way, as a list item holds buttons, register the variable with `inherits: false`, so the inner one doesn't move along, and with `syntax: '*'` and no initial value, so the target shows while nothing moves.
- **A value goes into the unit of what it is written to or compared with.** A box's `getBoundingClientRect()`, a pointer's `clientX` and `clientY`, and the window's size (`innerHeight`, the root's `clientWidth`) are the page's px, with every CSS `zoom` on the way to the element applied. An element's `offsetWidth`, `scrollTop`, and computed style, and the px written to its style, are its own, without them. So a scroll position is the scroller's px (the window's, the page's, whatever `zoom` the root or the body has), and a `transform` or a length written inline is the element's that has it. `zoomOf` (`primitives/zoom`) turns one into the other.
  - An element's size written back to it, as a button group's widths, is read in its own px: its computed size, which an opening animation's `scale` doesn't change either. `offsetWidth` is rounded to whole px, which adds up over a row or down a column.
  - `attachDrag` reports distances and speeds in the element's px, so a component's thresholds for how far and how fast a drag went, as a bottom sheet's 56px and its fling's speed, or a switch's, are the element's too, and scale with the zoom as the distances it moves do. Its threshold for starting, how far the pointer moves before a drag starts, stays the page's: it tells a tap from a drag before anything moves, as the hand does.
  - `zoomOf` reads `currentCSSZoom`, which reached every engine only in 2026, with Safari 26.4 (Chrome 128, Firefox 126: [MDN's compatibility data](https://developer.mozilla.org/en-US/docs/Web/API/Element/currentCSSZoom#browser_compatibility)). Without it, it gives 1: Rio measures there as it did before reading it, and a zoom other than 1 can put what it places off by the zoom.
- Primitives are tested in a real browser (see Testing).

### Overlays

Menus, tooltips, dialogs, modal sheets, a modal navigation rail, and a search view float above the page, and so does a snackbar, apart from them. Two primitives carry them: `attachOverlay` shows them and keeps them in order, and `attachAnchoredPosition` places menus and tooltips next to what opened them. The modal ones are built on `attachModal` (`primitives/modal`), which adds to the overlay what every modal `<dialog>` does: Escape and a click on the scrim ask to close, the page doesn't scroll, Tab goes round the dialog's elements, and the end of the closing motion is reported. These are Rio's decisions; the spec only asks that "menus temporarily appear in front of all other permanent UI elements".

- **Overlays live in the top layer, not on a z-index.** Menus and tooltips are popovers, and dialogs, modal sheets, a modal navigation rail, and a search view are `<dialog>` shown with `showModal()`. The top layer stacks them in the order they open, above the page, so a dialog covers a menu opened before it, and a menu opened from a dialog covers the dialog. No ancestor's `overflow` or `transform` clips them, and the app doesn't manage z-indexes. The cost: nothing outside the top layer can sit above an open Rio overlay. A top layer element the app opens later, such as its own dialog, does.
- **Menus use the browser's popover stack** (`popover="auto"`). A popover inside another one, or shown from an element inside it (`show(source)`), keeps that one open; showing an unrelated one closes the rest; a click outside closes them all; and a modal dialog closes them as it opens. That is how nested menus behave, and it held in Chromium 158, WebKit 27.2, and Firefox 160.
- **Rio fills in where the browser falls short or differs:**
  - Escape closes only the topmost overlay. Firefox closes at once every popover that opened without a user activation, such as a submenu opened on hover, while Chromium and WebKit close the topmost. `attachOverlay` takes the keydown first (bubbling, so an element that handles Escape itself keeps it), cancels the browser's handling, and asks the topmost overlay to close.
    - Escape aimed at a dialog or popover the app opened itself, with the focus inside it, is left to the browser. One case is left over: an auto popover of the app's own, above a Rio overlay and without the focus, doesn't get Escape.
    - While a Rio overlay is open, even a tooltip, Escape arrives canceled. An app that handles Escape on `window` only when `defaultPrevented` is false doesn't see it then. That's accepted: closing a tooltip with Escape is what WCAG 1.4.13 asks for.
  - Closing an overlay closes the overlays opened from it. The browser does this for nested popovers but not for a popover opened from a dialog.
  - A transient overlay, such as a tooltip, closes when any other overlay opens. Tooltips are `manual` popovers, since Safari doesn't support `popover="hint"` yet.
  - `covered()` tells whether an overlay opened later, other than a transient one, is still open. A click on a dialog's scrim asks the dialog to close only when nothing covers it, so the click closes the menu over it first (Rio's choice).
  - Each document keeps its own record, so overlays in an iframe stack among themselves.
- **A snackbar shows in the top layer, but isn't one of these overlays.** It shows without the person doing anything, so it stays out of `attachOverlay`'s order: it doesn't close a transient tooltip as an overlay opening does, and takes Escape only with the focus in it, leaving it to the overlays otherwise. `attachSnackbarHost` shows it as a manual popover itself. A modal dialog makes a popover shown above it inert, so the next snackbar waits while one is open (see snackbar.md).
- **Adapters keep clicks and presses in an overlay**, in their framework's own events: a dialog, a tooltip, a menu and its submenus, a select's list, the docked date picker's calendar, and a snackbar. The overlay shows in the top layer but sits in the app's markup, where a card or a row around it may handle clicks of its own. Keys go on, for Escape. Core can't stop them: frameworks such as React handle events at the app's root, so a native `stopPropagation()` in the overlay would hide every click in it from the app. Core names the events (`OVERLAY_PRESS_EVENTS`); Vue stops each on the overlay's root with `v-on="keepPresses"`, and a React adapter would stop React's events on the overlay's root.
- **`open` stays the adapter's,** with one limit. The adapter calls `show()` and `hide()`, and `onClose(reason)` tells it when an overlay closes or asks to close on its own:
  - `'escape'`: Escape, or the back gesture on a dialog. This one is a request: the overlay is still open, and the adapter can turn it down, as a dialog with unsaved changes might.
  - `'dismiss'`: the browser closed it, after a click outside or another popover or modal dialog opening. A closing popover's `beforetoggle` can't be canceled, so this can't be stopped.
  - `'parent'`: the overlay it was opened from closed.
  - `'replaced'`: another overlay opened, and this transient one gave way.

  All but `'escape'` arrive after the overlay closed, so the adapter has to follow them. A component's own API still reports through `onChange` and `on<State>Change` (see Core output); the reason is the primitive's.

- **The adapter may apply `open` late, or not at all.** React, for one, renders state set outside its own events a task or more later. So `attachTooltip` and `attachSubMenu` go by the state they last asked for, or were synced to, rather than by what the DOM shows: a press between asking a tooltip to open and its opening still closes it, and moving on from an item closes the submenu it asked to open. An app may also turn a request down by leaving `open` as it is; the next event asks again. `attachDialog` asks at every Escape and click on the scrim, so a request turned down that way never blocks the next.

- **Right to left, stylesheets read `--rio-dir-sign`, not `:dir()`.** `base/direction.css` sets it to 1 or -1 from the `dir` attribute of the nearest element with one, as `:dir()` reads it, and the rules work it into `calc()`: a scale, a turn, an origin, a position from one end, an `order`. A build for older browsers turns `:dir()` into `:lang()`, which a page's `dir` doesn't reach, as Vite's default CSS target does; `styles/src/styles.test.ts` keeps `:dir()` out. A component whose stylesheet reads the variable imports `base/direction.css` with it, as `vue/src/stylesheets.test.ts` checks; without it the variable falls back to 1, left to right.
- **Placing is done in JavaScript, not with CSS anchor positioning.** Anchor positioning reached every engine only in January 2026 (Chrome 125, Safari 26, Firefox 147), so older browsers would get no placement at all. JavaScript also tells the stylesheet which side the element ended up on (`data-side`), which the opening motion needs, and can anchor to a point, as context menus do. It places the element's margin box, so a stylesheet can keep room around what shows with padding and as much negative margin, as a grouped menu does for its groups' shadows, which its scrolling would cut. Revisit once anchor positioning is Baseline widely available (mid-2028).

## Shared helpers

A helper moves up only when a second caller actually needs it.

| Level | When                                                    | Where                                                                                                         |
| ----- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1     | Used in one file (the default)                          | Stays in that file, not exported                                                                              |
| 2     | A second file in the same package needs a pure function | `src/utils/<topic>.ts`, not exported from the package                                                         |
| 3     | A second package needs it                               | `packages/shared`, a private package bundled into each consumer by tsdown. Created the day it's first needed. |

- Don't extract ahead of time. For example, `kebab` in `color/color.ts` stays at level 1 until another file needs it.
- Group helpers by topic (`utils/string.ts`, `utils/math.ts`). No catch-all `utils.ts` or `helpers.ts`.
- Rename on the way up. A short local name like `kebab` becomes `kebabCase` once it's shared.
- Helpers are not public API. Functions users call, such as `colorVar` and `elevationVar`, live in their feature folder and are exported from `index.ts`. Helpers never are.
- Nothing in `utils/` or `shared` touches the DOM or a framework: a helper that reads an element, or the page, is a DOM behavior, and goes in `primitives/`, as `tabbablesIn` (`primitives/focus/`). A selector, a string, stays a helper (`FOCUSABLE_SELECTOR`).
- Helpers are pure functions: what they return depends on their arguments alone, and they change nothing, neither an event nor a state of their own.
- A helper may keep what it made for the next call with the same arguments, as `utils/intl.ts` keeps `Intl` formats: what it returns stays the same, so it stays pure.
- What isn't pure goes where it serves once a second file needs it. A DOM behavior, or a tool with a state of its own, goes in `primitives/` (see Primitives), as `createTypeahead`, which keeps the characters typed a moment ago. A part that several components share, as a navigation destination (`destination/`) or an element that acts as a whole (`actionable/`), gets a folder of its own under `src/`, or goes beside what it builds on, as `badge/item-badge.ts`. Such a part isn't a component: it has no skeleton, and no block in the contract test.
- Helpers get tests, next to the source like everything else.

## Ported code

Where the spec has no web version and Google's implementation is open source, Rio may port it rather than write its own. The shape library is one: `core/src/primitives/shapes/` is androidx graphics-shapes and Compose Material3's `MaterialShapes`, in TypeScript. The carousel's keylines are another: `core/src/carousel/` holds Compose Material3's carousel math, beside Rio's own carousel. The loading indicator is a third, in part: `core/src/loading-indicator/loading-indicator.ts` follows Compose Material3's `LoadingIndicator.kt` for its shapes, their scale, and the motion, and `SpringEstimation.kt` for the spring's duration. It is one file beside Rio's own part and props, the motion a function of the time since it started rather than the original's structure. Its shapes' scale and its morphs are tested against the original's output (see Goldens); the rest, as its loop of shapes, its timing, and its spring's end, against the original's constants.

- **One commit.** Port from one androidx commit (`079e2e3` today). Each file's header names the original's file and the commit, and the docs link the files at it (`foundations.md`'s Sources, `components/carousel.md`): a link to a file there runs past the comments' 100 columns. Moving to a newer one moves every ported file and the goldens together.
- **The original's structure inside, Rio's API outside.** Each of the original's files becomes one file (all but `Format.kt`, which only formats debug output), internals and classes included, so a change upstream can be followed line by line. What is exported turns into plain data and functions (`createMorph` for `Morph`, `roundedPolygon` for `RoundedPolygon`'s constructors). Since the files hold internals too, `index.ts` exports from them by name, never with `export *`.
- **Each file says where it came from**: the original file and commit, its copyright line ("Copyright 2022 The Android Open Source Project"), the Apache License 2.0, and after "Changed:", what Rio changed. `NOTICE` credits the projects ported.
- **Numbers are 64-bit.** Android computes in 32-bit Floats; the port doesn't imitate their rounding. Where that changes the outcome, it follows what the original's code and comments mean.
- **The original's bugs are fixed where its intent is clear**, with a comment at the spot that says what the original does and what Rio does instead, and a line in the file's header. Differences a user could see are listed in `foundations.md`.
- **Tested against the original's output** (see Goldens). Tests ported from the original sit next to the code, as Rio's own do.

## Code style

- **Formatting**: oxfmt with single quotes, semicolons, and a 100-column line width (`.oxfmtrc.json`). Run `pnpm fmt` to format and `pnpm fmt:check` to check.
- **Linting**: oxlint with the eslint, typescript, unicorn, oxc, and vue plugins (`.oxlintrc.json`). Run `pnpm lint`. Vue templates aren't linted yet; ESLint may be added for them later if template mistakes become common.
- **Language**: write code comments, `README.md`, the package READMEs, and this file in English. Localized READMEs live in `i18n/`, such as `i18n/README.ko.md`.
- **The package README**: `packages/vue/README.md`, the page npm shows, is the root `README.md` without its Roadmap, Development, and README Translations sections. Change the two together. A line the npm page needs stays outside those sections.
- **Comments, by their reader**:
  - A `/** */` comment says what something is, for whoever uses it, as an editor shows it there: what a function, a type, a member, or a variable is or holds. That goes for a variable inside a function, or in a Vue component's `<script setup>`, too.
  - A `//` comment says why, or what the code next to it does, for whoever reads the code: a reason, a catch, a step of a behavior, the original a port follows.
  - A file's header comment, `//`, says how a behavior goes and why. What its caller has to give and do, as which element an argument is, what the markup and the stylesheet need, and when to call `sync()` or `update()`, goes in the JSDoc of the `create*` or `attach*` and of its options and handle.
  - The JSDoc of a component's props is the app's to read, as the adapters pass the props on: what only an adapter needs to know of a prop, as that the adapter resolves it or keeps it, goes in a `//` above it.
  - A comment says how Rio's code behaves, not how another library's does, nor who chose it or when: it may name where a value comes from, in parentheses (`(Compose's RevealListTokens)`); what Rio follows and why goes in the docs' In Rio, and ported code names its original (see Ported code).
- **Version pins**:
  - tsdown, oxfmt, and oxlint are pinned to exact versions because they are pre-1.0 or move fast.
  - Vitest and `@vitest/browser-playwright` are pinned to the same exact version, so the browser provider always matches Vitest.
  - TypeScript stays on 6.x until vue-tsc supports TypeScript 7.
  - VitePress is pinned to an exact version while 2.0 is in alpha. Its stable 1.x line is built on Vite 5.
  - Shared versions live in the `catalog` in `pnpm-workspace.yaml`.

## Writing about the spec

`docs/foundations.md` covers the system-wide foundations, and each component gets its own page in `docs/components/<id>.md` (for example `docs/components/button.md`), with Spec, Recommendations, and In Rio sections.

In all of them, keep three kinds of statements apart and label them:

- **Spec**: token values and normative definitions from Google.
- **Recommendations**: guidance prose on m3.material.io (dos, don'ts, "should").
- **In Rio**: what Rio decides on top, with the reason.

From Compose Material3, take what the spec says only from the public interface: signatures, `*Defaults` objects, `tokens/*.kt`, and public KDoc and samples. Never present `private` or `internal` code as the spec. Where the spec leaves something out that only Compose's implementation has, such as the loading indicator's motion, Rio may follow it as its own choice: say so under In Rio. Either way, link the files at the androidx commit you read.

Rio's defaults follow the spec. Recommendations become options or component-level practice, and never quietly change a default. Never present a Rio decision as the spec. Where Rio goes against the spec or a recommendation, mark the spot with a quoted note that starts with **Deviation from the spec.** or **Deviation from a recommendation.**, and say what Rio does instead and why. See the ripple's touch delay in `docs/foundations.md`, section 6.

## Docs site

`docs/` is a VitePress site (`@rio-m3e/docs`). `.github/workflows/docs.yml` publishes it to GitHub Pages when a release is published, together with npm, so the site matches the released packages. Run `pnpm docs:dev` to work on it and `pnpm docs:build` to check it; the build fails on dead links, but not on dead anchors (`page.md#heading`), so check those by hand.

Publishing needs a one-time setup on GitHub:

1. **Settings → Pages → Source**: "GitHub Actions".
2. **Settings → Environments → github-pages → Deployment branches and tags**: allow the branch `main` and the tags `v*`. GitHub creates this environment with the first step and usually allows only the default branch, which is `dev`. A deployment from a release tag or from `main` then fails with "… is not allowed to deploy to github-pages due to environment protection rules".

- **Pages** are the Markdown files under `docs/`. The navigation and sidebar are in `docs/.vitepress/config.ts`, so a new page needs an entry there.
- **Pages are written by hand** where possible, all but the changelog (`docs/changelog.md` includes `CHANGELOG.md`).
- **Languages**: the English pages are at the docs' root, and the Korean ones under `docs/ko/` at the same paths. A page machine-translated from its page in the other language says so in its frontmatter, `machineTranslatedFrom: ko` or `en`, and the page then starts with a note that links the original. The build fails on a flag that doesn't name the other language, an original that isn't there, or a page whose layout isn't `doc`.
- **A heading a link points to has an explicit id**, in English and the same in both languages: `### 글꼴 설치 {#install-the-font}` on the Korean page, `### Install the font {#install-the-font}` on the English one. VitePress makes a Korean heading's own id out of decomposed jamo (Unicode NFD), which a link typed in Korean (NFC) never matches, so the link lands at the top of the page. With the same id in both, a translation keeps its links as they are.
- **Examples**: each component page starts with an Examples section. An example is a plain SFC in `docs/demos/`, under the path of the page that shows it (`docs/demos/components/button/` for `components/button.md`), written as app code would be (imports from `@rio-m3e/vue`, no docs-only helpers), because the page shows its source as the example's code. The Korean page and its English translation show the same example: both import it from the docs' root, and show its code with `@`, the docs' root, so the path is the same at any depth:

  ```md
  <script setup>
  import Variants from '/demos/components/button/Variants.vue';
  </script>

  <Demo><Variants /></Demo>

  ::: details Code
  <<< @/demos/components/button/Variants.vue
  :::
  ```

- **One adapter draws the examples.** Every adapter renders the same markup (see Core output and Markup contract), so the live examples use the Vue adapter only. When another adapter exists, its code goes next to the Vue code in a code group, and the live example stays Vue.
- **The site wears Rio's theme.** `docs/.vitepress/theme/` writes the theme variables during server rendering and points VitePress's colors and font at them. It registers the Material Design Icons of `docs/.vitepress/theme/icons/mdi.ts` with `createRio`, so a component draws its own icons where an example gives no slot. Examples sit in `.vp-raw`, which keeps VitePress's styles out (`docs/postcss.config.mjs`), so they look the way they do in an app.
- **The components overview's thumbnails are Rio's own drawing.** `docs/thumbnails/scenes/` holds a scene for each card of `components/overview.md` (`Button.vue` for `button`), and `pnpm --filter @rio-m3e/docs thumbnails [id ...]` captures them in Chromium, light and dark, as `docs/public/thumbnails/<id>-light.webp` and `-dark.webp`. Capture a component's again when its look changes, and review the images like code.
- **Imports come from `src`** through the `@rio-m3e/source` condition, as in the playground, so the site always shows the current code without a build.
- The build also writes `llms.txt` and `llms-full.txt`, Markdown copies of the docs for AI tools, with each example's code in place of the live example (vitepress-plugin-llms).
- On GitHub, the Markdown shows `<Demo>` and `:::` blocks as plain text. Read the docs on the site.

## Testing

Vitest runs three projects, configured in the root `vitest.config.ts`:

| Project   | Covers                                                                                                             | Runs in                                                        | Command            |
| --------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ------------------ |
| `unit`    | `packages/tokens`, `packages/core` (except `primitives`), `packages/styles`, and `packages/vue`'s `*.node.test.ts` | Node                                                           | `pnpm test`        |
| `browser` | `packages/vue` (`*.test.ts`, other than `*.node.test.ts`) and `packages/core/src/primitives`                       | Headless Chromium through Playwright                           | `pnpm test`        |
| `vrt`     | `packages/vue` (`*.vrt.test.ts`)                                                                                   | Headless Chromium at 1280×720; in CI, the Playwright container | `pnpm test:visual` |

- `pnpm test` watches for changes locally and runs once in CI. Pass `--run` to run once locally.
- A Vue test that reads files, as `exports.node.test.ts` reads the sources with TypeScript, can't run in the browser: it is named `*.node.test.ts`, and runs in `unit`.
- First-time setup: `pnpm exec playwright install chromium`.

### Calculations

- Assert exact values for anything transcribed from a spec, and keep a second copy of the spec values in the test, written independently of the source (see `elevation.test.ts`). A typo in the source then fails the test instead of slipping through.
- Use snapshots for output too large to write by hand (see `color.test.ts`). Snapshots live in `__snapshots__/` next to the test and are committed.
- Review snapshot diffs like code. An unexpected diff after a dependency upgrade, such as MCU, is a regression until proven otherwise. Update snapshots with `pnpm test --run -u` only when the change is intended.

### Goldens

Ported code is tested against what the original returns. For each port, a Kotlin program in `scripts/` runs the original on the JVM on fixed inputs and writes its output next to the port, to `__goldens__/*.json`. `goldens.test.ts` builds the same inputs with the port and compares.

- `scripts/shapes-goldens/` runs graphics-shapes 1.1.0 (its code matches the commit Rio ports) and Compose's `MaterialShapes`, for `primitives/shapes/`, and the loading indicator's morphs (`morphs.json`) and its shapes' scale (`loading-indicator.json`, which `loading-indicator.test.ts` reads), for `loading-indicator/`.
- `scripts/carousel-goldens/` runs copies of Compose Material3's carousel files at the commit Rio ports, for `carousel/`. The files are internal to Compose and need it, so `ComposeCompat.kt` stands in for the Compose types they use.
- The goldens are committed and only read: neither CI nor `pnpm test` needs a JVM. Regenerate them, with JDK 21, when the port moves to another commit or for new cases (the generator's `README.md`).
- Compare within 1e-4, since Kotlin computes in 32-bit Floats, or within a millionth of the case's largest number where that is more: Float's own step passes 1e-4 above 1024, and a carousel's pixels reach thousands.
- A case where the port differs on purpose stays in the goldens, and the test checks it against something else, such as `DEVIATIONS` and `TIED_MORPHS` in the shapes' `goldens.test.ts`; it is never dropped.
- So does a tie, where a choice falls exactly on its boundary and 32-bit and 64-bit rounding can take the original and the port opposite ways (see Ported code). The test accepts either way there, and only there, such as at the shapes' `isStraightCorner`, or at the carousel's cutoffs on the container's edge and flags at the halfway point between two steps.
- oxfmt skips `__goldens__/` (`ignorePatterns` in `.oxfmtrc.json`).

### Rendering and behavior

- Render components with `vitest-browser-vue` in real Chromium, and query elements by role (`getByRole('switch')`), not by class name.
- Test the adapter contract: what the component emits, that it keeps its state while nothing binds it, and that the app owns the state bound with its event (see Vue models).
- Test primitives on a plain element built in the test, by dispatching the events they listen to (see `ripple.test.ts`).
- Playwright refuses to click elements with `aria-disabled="true"`, but real pointers can still click them. To test a disabled guard, use `click({ force: true })`.
- Check focusability with `element.focus()` and `document.activeElement`, not with Tab. Where Tab lands depends on where the previous test left the focus, which can be outside the page, so Tab-based tests pass or fail depending on test order.
- **A test during which Vue or Rio warns fails** (`packages/vue/src/test/setup.ts`, a setup file of the browser projects). Vue warns only in development, so nothing else would catch what it warns about, and Rio's warnings would go by in the output. A warning that comes after a test has ended fails the next test, or the file. A test that expects a warning spies on `console.warn`, which this doesn't see then.

### Markup contract

- `packages/vue/src/contract.test.ts` renders every component in a few configurations and checks the DOM against the component's skeleton from `core` with `expectSkeleton` (`@rio-m3e/testing`). For each configuration it builds the `core` API from the same props and content, and checks, part by part:
  - the tag, and the order and nesting of the parts, with none missing and none extra, and no part whose decision is false;
  - every attribute `core` gives the part: class names as tokens, `undefined` as absent;
  - no text outside the parts that hold content, since it would end up in the accessible name;
  - on parts inside the root, no `aria-*`, `role`, or `tabindex` that `core` didn't give, so an adapter can't hide or rename what assistive technology reads.
- Other extra attributes are allowed, such as `data-ripple` from a primitive, and so is anything on the root, which the app can pass attributes through to.
- Which content fills a part (`showsSelectedIcon()`) is checked in the contract test itself, with `findPart`, since the skeleton doesn't look inside content.
- Configurations cover each decision both ways (with and without an icon, on and off, toggles), disabled states, and one with every non-boolean prop away from its default, which catches a prop the adapter fails to pass on.
- A new component gets a skeleton in `core` and a block in the contract test. A new adapter writes the same test against the same skeletons, with the same `expectSkeleton` from `@rio-m3e/testing`, a private package that is never published, since it uses the DOM and Vitest.

### Visual regression

Pixels differ across operating systems, fonts, and browser versions, so the committed reference screenshots come from one fixed environment: the official Playwright container (`mcr.microsoft.com/playwright:v1.65.0-noble`) that the `visual` job in `ci.yml` runs in. They are never made on a local machine.

- **Writing tests**: name them `*.vrt.test.ts`, next to the component. Import the helpers from `packages/vue/src/test/vrt.ts`: they load Roboto from `@fontsource/roboto` instead of relying on system fonts, apply the default theme, and render a gallery on the theme's surface in the light or dark scheme. `keyboardFocus()` focuses an element so it shows its focus ring; assert `:focus-visible` before the screenshot.
- **Keep galleries inside the 1280×720 test frame.** Anything past it is cut off; lay large sizes out in rows.
- **References** are stored in `__screenshots__/` next to the test and committed. In CI a missing or different screenshot fails the `visual` job, which uploads the actual and diff images as the `visual-diffs` artifact.
- **Locally**, `pnpm test:visual --run` compares against references in `.vitest/screenshots/` instead, which is git-ignored, so it shows what your change did on your machine. The first run creates them and fails with "Review it before running tests again"; run it again.
- **To add or update references**: push the branch, run **Actions → Update screenshots** on it, download the `screenshots` artifact, and extract it at the repository root (`unzip screenshots.zip && tar xf screenshots.tar`). Review the images like code, then commit them.
- **Upgrading Playwright**: the version in the root `package.json` is pinned and must match the container tag in `ci.yml` and `screenshots.yml`. Change all three together, then retake every reference.
- Failure artifacts (actual and diff images) go to `.vitest/attachments/`, which is git-ignored.

### Known quirks

- The `unit` project inlines `@material/material-color-utilities` (`server.deps.inline`) because MCU 0.4.0 breaks under Node ESM (upstream #195).
- If Vitest warns that Vite reloaded a test page, add the newly optimized dependency to `optimizeDeps.include` in the browser projects.
- `getAnimations()` doesn't report animations on a pseudo-element that doesn't exist, which is the case when the test loads no CSS that gives it `content`. To check that a primitive animates `::after`, spy on `element.animate` instead.

## Branches and commits

- `dev` is the working branch and GitHub's default. Open pull requests against `dev`.
- `main` moves only on releases.
- Before you commit, run:

  ```sh
  pnpm fmt:check && pnpm lint && pnpm typecheck && pnpm test --run && pnpm build && pnpm typecheck:dist && pnpm test:browser-build && pnpm docs:build
  ```

- CI (`.github/workflows/ci.yml`) runs the same checks on every push to `dev` and every pull request against `dev` or `main`, on Node 24 with a frozen lockfile. Its `visual` job runs the `vrt` project in the Playwright container (see Visual regression).
- Commit messages follow Conventional Commits: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `ci:`, `chore:`.
  - `test:` changes only tests, test helpers, or reference screenshots.
  - `ci:` changes only `.github/workflows/`.

## Releases

Each version goes to npm and to a GitHub release, as the same four tarballs. The packages are published under the `@rio-m3e` scope, which belongs to the `rio-m3e` organization on npm.

- **Versions move together.** Every published package under `packages/` has the same version, and the tag is that version with a `v` (`v0.1.0`). Private packages, such as `testing`, keep `0.0.0`; the release scripts skip them. Before 1.0, a minor version may break the API.
- **CHANGELOG.md** gets a `## [x.y.z] - date` section for each release, in the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format, plus a link reference at the bottom. The release notes are that section, followed by a `pnpm add` line.
- **Tarballs** come from `pnpm release:pack`, which builds and packs each package into `release/`. Each tarball carries the repository's `LICENSE` and `NOTICE`, which Apache-2.0 requires with every copy; the NOTICE also credits material-color-utilities, bundled in `@rio-m3e/tokens`, and the androidx code ported into `@rio-m3e/core`. That's why `NOTICE` is in each package's `files`.
- **Preview the notes** with `pnpm release:notes v0.1.0`. The script fails if a package's version doesn't match the tag or the changelog has no section for it.
- **npm publishing is trusted publishing** (OIDC) from `.github/workflows/publish.yml`. No npm token is stored anywhere, and npm attaches provenance, which needs the `repository` field in each `package.json`. `publishConfig.access` is `public` because scoped packages are private by default.

To release:

1. On `dev`, set the version in every `packages/*/package.json`, add the CHANGELOG.md section, and commit.
2. Merge `dev` into `main` with `--no-ff`, so each release is one merge commit on `main`, and push `main`.
3. Tag that merge commit (`git tag -a v0.1.0 -m v0.1.0`) and push the tag.
4. Fast-forward `dev` to `main` and push it, so the tag is reachable from `dev` too (`git describe` and `git log v0.1.0..` work there).
5. `.github/workflows/release.yml` runs the CI checks, writes the notes, packs, and creates a **draft** release with the tarballs attached.
6. Review the draft on GitHub and publish it. That starts `publish.yml`, which publishes the same tarballs to npm, dependencies first. Versions already on npm are skipped, so a failed run can be re-run. It also starts `docs.yml`, which publishes the docs site.

### Trusted publishing setup

npm can only trust a workflow for a package that already exists, so the first version of each package is published by hand:

1. After `release.yml` has made the draft, download its four tarballs.
2. Log in with `npm login`. With a passkey as the second factor, finish the login in a browser that can reach the passkey: Chrome, or the phone itself. Firefox on Linux can't.
3. Publish the tarballs, dependencies first: `npm publish ./rio-m3e-tokens-0.1.0.tgz`, then `core`, `styles`, and `vue`. Keep the `./`: npm reads a path like `release/x.tgz` as a GitHub repository.
4. Publish the draft. `publish.yml` finds every version already on npm and skips them.

Then, shortly before the next release, set up each package on npmjs.com:

1. **Settings → Trusted Publisher → GitHub Actions**: owner `LegenLee`, repository `rio`, workflow `publish.yml`, environment `npm`. The label is optional. A new trusted publisher expires if it doesn't publish within 2 days, so don't set it up long before a release.
   - **Allowed actions**: turn on **Allow npm publish**, and leave **Allow npm dist-tag** off. `npm stage publish` is always allowed, and new trusted publishers allow only that by default. A staged version waits in npmjs.com → Staged Packages until a maintainer approves it with the second factor, and the approval can't use OIDC. `publish.yml` publishes directly with `npm publish`, so it needs the publish permission. It sets the dist-tag while publishing (`--tag`), which worked for v0.2.0 without the dist-tag permission; that permission is for running `npm dist-tag` on its own.
   - The provider and the required fields can't be changed later; to change them, delete the trusted publisher and create a new one.
   - Editing a package's settings needs a session signed in with the second factor. If npmjs.com answers "Please configure 2FA to edit this package" although 2FA is on, sign in again where the passkey works (Chrome, or the phone).
2. After the first release published this way, set **Settings → Publishing access** to "Require two-factor authentication and disallow tokens". Trusted publishing keeps working, because it doesn't use tokens.
