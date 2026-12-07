/*
 * Writes the reference data ("goldens") for the TypeScript port of Compose Material3's carousel
 * keylines in packages/core/src/carousel. Each case records its input, so the TypeScript tests can
 * build the same thing and compare. See README.md.
 */

import androidx.collection.FloatList
import androidx.compose.material3.carousel.CarouselItemDrawInfoImpl
import androidx.compose.material3.carousel.CarouselState
import androidx.compose.material3.carousel.Constraints
import androidx.compose.material3.carousel.Density
import androidx.compose.material3.carousel.Keyline
import androidx.compose.material3.carousel.KeylineList
import androidx.compose.material3.carousel.LayoutDirection
import androidx.compose.material3.carousel.LayoutModifier
import androidx.compose.material3.carousel.MeasureScope
import androidx.compose.material3.carousel.Measurable
import androidx.compose.material3.carousel.Modifier
import androidx.compose.material3.carousel.PagerState
import androidx.compose.material3.carousel.Placeable
import androidx.compose.material3.carousel.PlacementScope
import androidx.compose.material3.carousel.RectangleShape
import androidx.compose.material3.carousel.Strategy
import androidx.compose.material3.carousel.calculateCurrentScrollOffset
import androidx.compose.material3.carousel.calculateMaxScrollOffset
import androidx.compose.material3.carousel.carouselItem
import androidx.compose.material3.carousel.getSnapPositionOffset
import androidx.compose.material3.carousel.heroKeylineList
import androidx.compose.material3.carousel.multiBrowseKeylineList
import androidx.compose.material3.carousel.uncontainedKeylineList
import java.io.File
import kotlin.math.abs
import kotlin.math.round

// JSON, written by hand to keep the generator free of dependencies

sealed interface J

class JObj(val entries: List<Pair<String, J>>) : J

class JArr(val items: List<J>) : J

class JRaw(val text: String) : J

fun obj(vararg entries: Pair<String, J?>) =
    JObj(entries.mapNotNull { (k, v) -> v?.let { k to it } })

fun arr(items: List<J>) = JArr(items)

fun num(f: Float): J {
    require(f.isFinite()) { "Not a JSON number: $f" }
    return JRaw(f.toString())
}

fun num(i: Int): J = JRaw(i.toString())

fun str(s: String): J = JRaw("\"$s\"")

fun bool(b: Boolean): J = JRaw(b.toString())

/** Arrays of numbers (and empty ones) stay on one line, so a keyline is one line of the file. */
fun render(j: J, indent: String = ""): String =
    when (j) {
        is JRaw -> j.text
        is JArr ->
            if (j.items.all { it is JRaw }) j.items.joinToString(", ", "[", "]") { render(it) }
            else
                j.items.joinToString(",\n", "[\n", "\n$indent]") {
                    "$indent  " + render(it, "$indent  ")
                }
        is JObj ->
            if (j.entries.isEmpty()) "{}"
            else
                j.entries.joinToString(",\n", "{\n", "\n$indent}") { (k, v) ->
                    "$indent  \"$k\": " + render(v, "$indent  ")
                }
    }

// What a golden records about the carousel's objects

/** A keyline as [size, offset, unadjustedOffset, isFocal, isAnchor, isPivot, cutoff] */
private fun keyline(k: Keyline): J =
    arr(
        listOf(
            num(k.size),
            num(k.offset),
            num(k.unadjustedOffset),
            bool(k.isFocal),
            bool(k.isAnchor),
            bool(k.isPivot),
            num(k.cutoff),
        )
    )

private fun keylines(list: KeylineList): J = arr(list.map { keyline(it) })

fun floats(list: FloatList): J = arr((0 until list.size).map { num(list[it]) })

/** The shift distances and points are private to Strategy: read them through reflection. */
private fun Strategy.private(name: String): Any =
    Strategy::class.java.getDeclaredField(name).apply { isAccessible = true }.get(this)

private fun strategy(s: Strategy): J =
    if (!s.isValid) obj("isValid" to bool(false))
    else
        obj(
            "isValid" to bool(true),
            "itemMainAxisSize" to num(s.itemMainAxisSize),
            "minItemSize" to num(s.minItemSize),
            "maxItemSize" to num(s.maxItemSize),
            "startShiftDistance" to num(s.private("startShiftDistance") as Float),
            "endShiftDistance" to num(s.private("endShiftDistance") as Float),
            "startShiftPoints" to floats(s.private("startShiftPoints") as FloatList),
            "endShiftPoints" to floats(s.private("endShiftPoints") as FloatList),
            "startKeylineSteps" to arr(s.startKeylineSteps.map { keylines(it) }),
            "endKeylineSteps" to arr(s.endKeylineSteps.map { keylines(it) }),
        )

// Scrolling: the scroll offsets each case is recorded at, and the pager state that gives each

/** On a 1/16 px grid, which Float and the JSON both hold exactly */
fun grid(x: Float): Float = round(x * 16f) / 16f

/**
 * About 20 scroll offsets from 0 to the largest: both ends exactly, evenly apart in between, and
 * through the start and end shift ranges, where the keylines change.
 */
private fun scrollOffsets(strategy: Strategy, max: Float): List<Float> {
    val start = strategy.private("startShiftDistance") as Float
    val end = strategy.private("endShiftDistance") as Float
    val inside = mutableListOf<Float>()
    for (i in 1 until 12) inside += grid(max * i / 12f)
    for (f in listOf(0.25f, 0.5f, 0.75f)) {
        inside += grid(start * f)
        inside += grid(max - end * f)
    }
    return (listOf(0f, max) + inside.filter { it > 0f && it < max }).distinct().sorted()
}

/**
 * A pager state that gives `offset` as its scroll offset, as carouselItem computes it
 * (calculateCurrentScrollOffset), and that scroll offset: a page, and an offset fraction within
 * about half a page, as Pager keeps them. The page size multiplies the fraction's rounding, so a
 * Float fraction can step over `offset`: the nearest scroll offset one gives then stands in.
 */
private fun stateFor(
    offset: Float,
    strategy: Strategy,
    itemCount: Int,
): Pair<CarouselState, Float> {
    val pageSize = (strategy.itemMainAxisSize + strategy.itemSpacing).toDouble()
    val candidates =
        (0 until itemCount)
            .map { page ->
                val snap = getSnapPositionOffset(strategy, page, itemCount)
                page to (offset + snap - page * pageSize) / pageSize
            }
            .filter { (_, fraction) -> abs(fraction) <= 0.75 }
            .sortedBy { (_, fraction) -> abs(fraction) }
    var nearest: Pair<CarouselState, Float>? = null
    for ((page, fraction) in candidates) {
        var down = fraction.toFloat()
        var up = down
        repeat(64) {
            for (f in listOf(down, up)) {
                val state = CarouselState(PagerState(page, f, itemCount))
                val scrollOffset = calculateCurrentScrollOffset(state, strategy)
                if (scrollOffset == offset) return state to scrollOffset
                val best = nearest
                if (best == null || abs(scrollOffset - offset) < abs(best.second - offset)) {
                    nearest = state to scrollOffset
                }
            }
            down = Math.nextDown(down)
            up = Math.nextUp(up)
        }
    }
    return checkNotNull(nearest) { "No page near scroll offset $offset" }
}

/**
 * Where carouselItem puts the item at `index`, as [size, translation, maskStart, maskEnd,
 * unadjustedCenter]: it measures and places the item, left to right, in a horizontal carousel.
 */
private fun placement(
    index: Int,
    state: CarouselState,
    strategy: Strategy,
    scrollOffset: Float,
): J {
    val info = CarouselItemDrawInfoImpl()
    val modifier =
        Modifier.carouselItem(index, state, { strategy }, info, RectangleShape, false)
            as LayoutModifier
    val measurable = Measurable { c -> Placeable(c.minWidth, c.minHeight) }
    // 100 px across; carouselItem makes the item the strategy's item size along the main axis
    val result =
        modifier.measure(MeasureScope(LayoutDirection.Ltr), measurable, Constraints(0, 0, 100, 100))
    val layer = PlacementScope().apply(result.placementBlock).layers.single()
    // carouselItem keeps the item's unadjusted center to itself: this is its expression.
    val itemSizeWithSpacing = strategy.itemMainAxisSize + strategy.itemSpacing
    val unadjustedCenter =
        (index * itemSizeWithSpacing) + (strategy.itemMainAxisSize / 2f) - scrollOffset
    return arr(
        listOf(
            num(info.sizeState),
            num(layer.translationX),
            num(info.maskLeftState),
            num(info.maskRightState),
            num(unadjustedCenter),
        )
    )
}

/** Everything recorded for one carousel: its keylines, strategy, and scrolling */
private fun golden(
    name: String,
    fn: String,
    args: List<Pair<String, J?>>,
    defaultKeylines: KeylineList,
    availableSpace: Float,
    itemSpacing: Float,
    itemCount: Int,
    beforeContentPadding: Float,
    afterContentPadding: Float,
): J {
    // As CarouselPageSize makes it, from the same space and spacing as the keylines
    val strategy =
        Strategy(
            defaultKeylines,
            availableSpace,
            itemSpacing,
            beforeContentPadding,
            afterContentPadding,
        )
    val input =
        obj(
            "fn" to str(fn),
            "args" to obj(*args.toTypedArray()),
            "itemCount" to num(itemCount),
            "beforeContentPadding" to num(beforeContentPadding),
            "afterContentPadding" to num(afterContentPadding),
        )
    if (!strategy.isValid) {
        return obj(
            "name" to str(name),
            "input" to input,
            "defaultKeylines" to keylines(defaultKeylines),
            "strategy" to strategy(strategy),
        )
    }

    val max = calculateMaxScrollOffset(CarouselState(PagerState(0, 0f, itemCount)), strategy)
    val scroll =
        scrollOffsets(strategy, max).map { target ->
            val (state, offset) = stateFor(target, strategy, itemCount)
            // The ends exactly; in between, an offset a few Float roundings away will do.
            check(offset == target || (target != 0f && target != max)) { "$name: $target" }
            obj(
                "scrollOffset" to num(offset),
                "keylines" to keylines(strategy.getKeylineListForScrollOffset(offset, max)),
                "page" to num(state.pagerState.currentPage),
                "pageOffsetFraction" to num(state.pagerState.currentPageOffsetFraction),
                "items" to arr((0 until itemCount).map { placement(it, state, strategy, offset) }),
            )
        }
    return obj(
        "name" to str(name),
        "input" to input,
        "defaultKeylines" to keylines(defaultKeylines),
        "strategy" to strategy(strategy),
        "maxScrollOffset" to num(max),
        "snapPositions" to
            arr((0 until itemCount).map { num(getSnapPositionOffset(strategy, it, itemCount)) }),
        "scroll" to arr(scroll),
    )
}

// The cases. 1dp is 1px: Density 1, as Rio takes CarouselDefaults' sizes in CSS pixels.

val density = Density(1f)

fun Float.label() = if (this == round(this)) toInt().toString() else toString()

fun multiBrowseGolden(): J =
    arr(
        buildList {
            for (width in listOf(380f, 412f, 600f, 840f)) for (preferred in listOf(186f, 120f)) {
                for (spacing in listOf(0f, 8f)) for (count in listOf(3, 6, 10)) {
                    val keylines =
                        multiBrowseKeylineList(
                            density = density,
                            carouselMainAxisSize = width,
                            preferredItemSize = preferred,
                            itemSpacing = spacing,
                            itemCount = count,
                        )
                    add(
                        golden(
                            "multi-browse-w${width.label()}-p${preferred.label()}" +
                                "-s${spacing.label()}-n$count",
                            "multiBrowseKeylineList",
                            listOf(
                                "carouselMainAxisSize" to num(width),
                                "preferredItemSize" to num(preferred),
                                "itemSpacing" to num(spacing),
                                "itemCount" to num(count),
                            ),
                            keylines,
                            width,
                            spacing,
                            count,
                            0f,
                            0f,
                        )
                    )
                }
            }
        }
    )

fun heroGolden(): J =
    arr(
        buildList {
            for (centered in listOf(false, true)) for (width in listOf(380f, 600f)) {
                for (preferred in listOf(null, 252f, 316f)) for (spacing in listOf(0f, 8f)) {
                    for (count in listOf(1, 2, 3, 5, 10)) {
                        val keylines =
                            heroKeylineList(
                                density = density,
                                carouselMainAxisSize = width,
                                preferredItemSize = preferred,
                                itemSpacing = spacing,
                                itemCount = count,
                                isCentered = centered,
                            )
                        add(
                            golden(
                                "hero-${if (centered) "centered" else "start"}" +
                                    "-w${width.label()}-p${preferred?.label() ?: "unset"}" +
                                    "-s${spacing.label()}-n$count",
                                "heroKeylineList",
                                listOf(
                                    "carouselMainAxisSize" to num(width),
                                    "preferredItemSize" to preferred?.let { num(it) },
                                    "itemSpacing" to num(spacing),
                                    "itemCount" to num(count),
                                    "isCentered" to bool(centered),
                                ),
                                keylines,
                                width,
                                spacing,
                                count,
                                0f,
                                0f,
                            )
                        )
                    }
                }
            }
        }
    )

fun uncontainedGolden(): J =
    arr(
        buildList {
            for (width in listOf(380f, 600f)) for (itemSize in listOf(125f, 150f, 186f)) {
                for (spacing in listOf(0f, 8f)) for (before in listOf(0f, 16f)) {
                    for (count in listOf(3, 10)) {
                        val keylines =
                            uncontainedKeylineList(
                                density = density,
                                carouselMainAxisSize = width,
                                itemSize = itemSize,
                                itemSpacing = spacing,
                            )
                        add(
                            golden(
                                "uncontained-w${width.label()}-i${itemSize.label()}" +
                                    "-s${spacing.label()}-b${before.label()}-n$count",
                                "uncontainedKeylineList",
                                listOf(
                                    "carouselMainAxisSize" to num(width),
                                    "itemSize" to num(itemSize),
                                    "itemSpacing" to num(spacing),
                                ),
                                keylines,
                                width,
                                spacing,
                                count,
                                before,
                                0f,
                            )
                        )
                    }
                }
            }
        }
    )

fun main(args: Array<String>) {
    val out = File(args.single())
    out.mkdirs()
    val files =
        mapOf(
            "multi-browse.json" to multiBrowseGolden(),
            "hero.json" to heroGolden(),
            "uncontained.json" to uncontainedGolden(),
        )
    for ((name, json) in files) {
        File(out, name).writeText(render(json) + "\n")
        println("${File(out, name).path}: ${File(out, name).length() / 1024} KB")
    }
}
