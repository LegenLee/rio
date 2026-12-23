# @rio-m3e/core

Framework-agnostic logic for [Rio](https://github.com/LegenLee/rio), a Material 3 Expressive implementation.

- **Each component**: its props, defaults, and state (`createButton`, `createSelect`, …); the attributes of each part of its markup, with a skeleton that describes the markup; and its behaviors in the page (`attachMenu`, `attachSlider`, …).
- **What components share**: the ripple, corner morphs, springs, drag, swiping an item sideways, moving items by a drag, scrollers that snap one item at a time, anchored positions, the Material shape library and its morphs, the carousel's keylines, languages and their messages, dates, and icons; and the overlay that shows menus, dialogs, and tooltips above the page.

Framework adapters such as [`@rio-m3e/vue`](https://www.npmjs.com/package/@rio-m3e/vue) are built on it, install it for you, and pass on what an app uses of it, such as a prop's values, the shape library, or springs: an app imports those from its adapter. Install it directly only to build an adapter, or components of your own that need more of it; the [conventions](https://github.com/LegenLee/rio/blob/main/CONVENTIONS.md) describe what an adapter does with it.

## License

Licensed under the Apache License 2.0. It includes code ported from [Android Jetpack](https://github.com/androidx/androidx) by The Android Open Source Project, also under the Apache License 2.0; see `NOTICE`.
