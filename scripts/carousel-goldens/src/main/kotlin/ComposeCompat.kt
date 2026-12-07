/*
 * Copyright 2019 The Android Open Source Project (`lerp`)
 * Copyright 2020 The Android Open Source Project (the `fast*` list helpers)
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/*
 * `lerp` is copied from androidx 079e2e3, compose/ui/ui-util/src/commonMain/kotlin/androidx/
 * compose/ui/util/MathHelpers.kt, and `fastForEach`, `fastForEachIndexed`, `fastFirstOrNull`,
 * `fastFilter`, and `fastMapIndexed` from ListUtils.kt beside it. Changed: without the
 * `public` modifier, and the list helpers without their KDoc, `contract` blocks, and opt-ins. The
 * rest of the file is Rio's own.
 */

/*
 * The Compose types and helpers that the carousel files (copied from Compose Material3 by
 * copy-carousel.mjs) use, so the generator runs on the JVM without Compose. Each does what its
 * Compose counterpart does for the carousel's math:
 *
 * - from androidx.compose.ui.unit: `Dp`, `dp`, `Density` (`Dp.toPx`), and `LayoutDirection`;
 * - from androidx.compose.ui.util: `lerp` for Floats and the `fast*` list helpers, as they are at
 *   androidx 079e2e3 but for their contracts;
 * - from androidx.compose.ui.layout and graphics: enough of `Modifier.layout`, `MeasureScope`,
 *   `Constraints`, `Placeable`, `placeWithLayer`, and `GraphicsLayerScope` for
 *   `Modifier.carouselItem` to run, measure, and place once, recording its layer;
 * - from Material3's CarouselState.kt: the page fields of `CarouselState.pagerState`, and
 *   `CarouselItemDrawInfoImpl` with plain fields for its states.
 */

package androidx.compose.material3.carousel

// androidx.annotation

@Retention(AnnotationRetention.BINARY) annotation class VisibleForTesting

// androidx.compose.ui.unit

@JvmInline value class Dp(val value: Float)

val Int.dp: Dp
    get() = Dp(toFloat())

interface Density {
    val density: Float

    fun Dp.toPx(): Float = value * density
}

fun Density(density: Float): Density =
    object : Density {
        override val density = density
    }

enum class LayoutDirection {
    Ltr,
    Rtl,
}

// androidx.compose.ui.util

/** Linearly interpolate between [start] and [stop] with [fraction] fraction between them. */
fun lerp(start: Float, stop: Float, fraction: Float): Float {
    return (1 - fraction) * start + fraction * stop
}

inline fun <T> List<T>.fastForEach(action: (T) -> Unit) {
    for (index in indices) {
        val item = get(index)
        action(item)
    }
}

inline fun <T> List<T>.fastForEachIndexed(action: (Int, T) -> Unit) {
    for (index in indices) {
        val item = get(index)
        action(index, item)
    }
}

inline fun <T> List<T>.fastFirstOrNull(predicate: (T) -> Boolean): T? {
    fastForEach { if (predicate(it)) return it }
    return null
}

inline fun <T> List<T>.fastFilter(predicate: (T) -> Boolean): List<T> {
    val target = ArrayList<T>(size)
    fastForEach { if (predicate(it)) target += (it) }
    return target
}

inline fun <T, R> List<T>.fastMapIndexed(transform: (index: Int, T) -> R): List<R> {
    val target = ArrayList<R>(size)
    fastForEachIndexed { index, e -> target += transform(index, e) }
    return target
}

// androidx.compose.ui and androidx.compose.ui.layout: a modifier is only ever a layout here

interface Modifier {
    companion object : Modifier
}

data class Constraints(val minWidth: Int, val maxWidth: Int, val minHeight: Int, val maxHeight: Int)

class Placeable(val width: Int, val height: Int)

fun interface Measurable {
    fun measure(constraints: Constraints): Placeable
}

class MeasureResult(val width: Int, val height: Int, val placementBlock: PlacementScope.() -> Unit)

class MeasureScope(val layoutDirection: LayoutDirection) {
    fun layout(width: Int, height: Int, placementBlock: PlacementScope.() -> Unit) =
        MeasureResult(width, height, placementBlock)
}

class LayoutModifier(val measure: MeasureScope.(Measurable, Constraints) -> MeasureResult) :
    Modifier

fun Modifier.layout(measure: MeasureScope.(Measurable, Constraints) -> MeasureResult): Modifier =
    LayoutModifier(measure)

/** Where `Placeable.PlacementScope` places with a layer: here, it records the layer. */
class PlacementScope {
    val layers = mutableListOf<GraphicsLayerScope>()

    fun Placeable.placeWithLayer(
        x: Int,
        y: Int,
        zIndex: Float = 0f,
        layerBlock: GraphicsLayerScope.() -> Unit,
    ) {
        layers += GraphicsLayerScope().apply(layerBlock)
    }
}

// androidx.compose.ui.graphics

interface Shape

object RectangleShape : Shape

class GraphicsLayerScope {
    var clip = false
    var shape: Shape = RectangleShape
    var translationX = 0f
    var translationY = 0f
}

// Material3's CarouselState.kt

class PagerState(val currentPage: Int, val currentPageOffsetFraction: Float, val pageCount: Int)

class CarouselState(val pagerState: PagerState)

class CarouselItemDrawInfoImpl {
    var sizeState = 0f
    var minSizeState = 0f
    var maxSizeState = 0f
    var maskLeftState = 0f
    var maskTopState = 0f
    var maskRightState = 0f
    var maskBottomState = 0f
}
