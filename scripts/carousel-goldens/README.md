# carousel-goldens

Writes the reference data ("goldens") that the TypeScript port of Compose Material3's carousel keylines in `packages/core/src/carousel/` is tested against. It runs the original Kotlin code on the JVM and records its output, with the input of each case, in `packages/core/src/carousel/__goldens__/`:

| File                | What it records                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `multi-browse.json` | `multiBrowseKeylineList` at widths 380, 412, 600, and 840, preferred item sizes 186 and 120, spacing 0 and 8, with 3, 6, and 10 items                         |
| `hero.json`         | `heroKeylineList`, start-aligned and centered, at widths 380 and 600, preferred item size unset, 252, and 316, spacing 0 and 8, with 1, 2, 3, 5, and 10 items |
| `uncontained.json`  | `uncontainedKeylineList` at widths 380 and 600, item sizes 125, 150, and 186, spacing 0 and 8, content padding 0 and 16 before (0 after), with 3 and 10 items |

For each carousel it records:

- the default keylines, each as `[size, offset, unadjustedOffset, isFocal, isAnchor, isPivot, cutoff]`;
- the `Strategy` made from them, as `CarouselPageSize` makes it: its start and end steps, shift distances and points (private, so read by reflection), and item sizes;
- the largest scroll offset, and each item's snap position (`getSnapPositionOffset`);
- at about 20 scroll offsets from 0 to the largest, both ends exactly: the strategy's keylines (`getKeylineListForScrollOffset`), and where `Modifier.carouselItem` puts each item, as `[size, translation, maskStart, maskEnd, unadjustedCenter]`.

Sizes are in pixels at a density of 1, so dp are pixels, as Rio's 1dp is 1 CSS pixel. `Modifier.carouselItem` takes its scroll offset from the pager state (`calculateCurrentScrollOffset`), so each scroll offset comes with the page and offset fraction that give it. Between the ends, a Float fraction can step over the offset aimed at; the nearest offset it gives is recorded instead.

The port's uncontained carousel differs on purpose when items have spacing (`keylines.ts`). Those cases are recorded all the same, and `goldens.test.ts` checks them against something else.

The goldens are committed, and the tests only read them: neither CI nor `pnpm test` needs a JVM. Rerun the generator when the port moves to a newer androidx commit, or to add cases.

## Running it

Needs JDK 21. The Gradle wrapper fetches Gradle, the Kotlin plugin, and androidx collection.

```sh
cd scripts/carousel-goldens
./gradlew run
```

## Which code it runs

The port follows androidx at `079e2e3` (2026-11-10). The carousel's code is internal to Compose Material3 and needs Compose, so the generator runs copies of its files at that commit, in `src/main/kotlin/`, made by `copy-carousel.mjs`:

- `Arrangement.kt`, `KeylineList.kt`, `Keylines.kt`, and `Strategy.kt`, as they are but for their Compose imports;
- `KeylineSnapPosition.kt`, without `KeylineSnapPosition`, which wraps `getSnapPositionOffset` in Compose's `SnapPosition` for Pager;
- `CarouselItem.kt`: what places an item, copied from `Carousel.kt` as it is: `CarouselAlignment`, `Modifier.carouselItem`, `calculateCurrentScrollOffset`, `calculateMaxScrollOffset`, `getProgress`, and the sizes of `CarouselDefaults`.

Each copy's header says what changed. `ComposeCompat.kt` stands in for the Compose types they use: `Density` and `Dp`, ui-util's `lerp` and `fast*` list helpers as they are at that commit, and enough of the layout and graphics layer for `Modifier.carouselItem` to measure and place an item once, recording its translation. To refresh the copies:

```sh
node copy-carousel.mjs <androidx checkout>/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel
```

The code here is derived from the Android Open Source Project and licensed under the Apache License, Version 2.0, as the files' headers say.
