/*
 * Copyright 2024 The Android Open Source Project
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
 * Copied from androidx 079e2e3, compose/material3/material3/src/commonMain/kotlin/androidx/
 * compose/material3/carousel/Carousel.kt, by copy-carousel.mjs.
 * Changed: only what places an item is copied, as it is: CarouselAlignment,
 * Modifier.carouselItem, calculateCurrentScrollOffset, calculateMaxScrollOffset, getProgress, and
 * of CarouselDefaults, the sizes Keylines.kt uses. The composables, CarouselPageSize,
 * drawDebugLines, and the fling behaviors are left out, and so are the Compose imports;
 * ComposeCompat.kt stands in for what they imported, and for CarouselState and
 * CarouselItemDrawInfoImpl.
 */

package androidx.compose.material3.carousel

import kotlin.jvm.JvmInline
import kotlin.math.abs
import kotlin.math.roundToInt

/** This class defines ways items can be aligned along a carousel's main axis. */
@JvmInline
internal value class CarouselAlignment private constructor(internal val value: Int) {
    companion object {
        /** Start aligned carousels place focal items at the start/top of the container */
        val Start
            get() = CarouselAlignment(-1)

        /** Center aligned carousels place focal items in the middle of the container */
        val Center
            get() = CarouselAlignment(0)

        /** End aligned carousels place focal items at the end/bottom of the container */
        val End
            get() = CarouselAlignment(1)
    }
}

/**
 * A modifier that handles clipping and translating an item as it moves along the scrolling axis of
 * a Carousel.
 *
 * @param index the index of the item in the carousel
 * @param state the carousel state
 * @param strategy the strategy used to mask and translate items in the carousel
 * @param carouselItemDrawInfo the item info that should be updated with the changes in this
 *   modifier
 * @param clipShape the shape the item will clip itself to. This should be a rectangle with a bounds
 *   that match the carousel item info's mask rect. Corner radii and other shape customizations can
 *   be done by the client using [CarouselItemScope.maskClip] and [CarouselItemScope.maskBorder].
 * @param isVertical true if the carousel is vertical, false if horizontal
 */
internal fun Modifier.carouselItem(
    index: Int,
    state: CarouselState,
    strategy: () -> Strategy,
    carouselItemDrawInfo: CarouselItemDrawInfoImpl,
    clipShape: Shape,
    isVertical: Boolean,
): Modifier {
    return layout { measurable, constraints ->
        val strategyResult = strategy.invoke()
        if (!strategyResult.isValid) {
            // If there is no strategy, avoid displaying content
            return@layout layout(0, 0) {}
        }

        val isRtl = layoutDirection == LayoutDirection.Rtl

        // Force the item to use the strategy's itemMainAxisSize along its main axis
        val mainAxisSize = strategyResult.itemMainAxisSize
        val itemConstraints =
            if (isVertical) {
                constraints.copy(
                    minWidth = constraints.minWidth,
                    maxWidth = constraints.maxWidth,
                    minHeight = mainAxisSize.roundToInt(),
                    maxHeight = mainAxisSize.roundToInt(),
                )
            } else {
                constraints.copy(
                    minWidth = mainAxisSize.roundToInt(),
                    maxWidth = mainAxisSize.roundToInt(),
                    minHeight = constraints.minHeight,
                    maxHeight = constraints.maxHeight,
                )
            }

        val placeable = measurable.measure(itemConstraints)
        // We always want to make the current focal item be the one at the front.
        // Items to the left and right of the focal item should descend progressively in zIndex
        // based on their distance from the focal item.
        val distance = abs(index - state.pagerState.currentPage)
        val itemZIndex = 1f / (1 + distance)

        val width = placeable.width.toFloat()
        val height = placeable.height.toFloat()

        layout(placeable.width, placeable.height) {
            val scrollOffset = calculateCurrentScrollOffset(state, strategyResult)
            val maxScrollOffset = calculateMaxScrollOffset(state, strategyResult)
            val keylines =
                strategyResult.getKeylineListForScrollOffset(scrollOffset, maxScrollOffset)

            // Find center of the item at this index
            val itemSizeWithSpacing = strategyResult.itemMainAxisSize + strategyResult.itemSpacing
            val unadjustedCenter =
                (index * itemSizeWithSpacing) + (strategyResult.itemMainAxisSize / 2f) -
                    scrollOffset

            // Find the keyline before and after this item's center and create an
            // interpolated keyline that the item should use for its clip shape and offset
            val keylineBefore = keylines.getKeylineBefore(unadjustedCenter)
            val keylineAfter = keylines.getKeylineAfter(unadjustedCenter)
            val progress = getProgress(keylineBefore, keylineAfter, unadjustedCenter)
            val interpolatedKeyline = lerp(keylineBefore, keylineAfter, progress)
            val isOutOfKeylineBounds = keylineBefore == keylineAfter

            // In a vertical carousel, the cross-axis is the width, so we must use
            // size.width to calculate the horizontal center of the mask.
            val centerX = if (isVertical) width / 2f else strategyResult.itemMainAxisSize / 2f
            val centerY = if (isVertical) strategyResult.itemMainAxisSize / 2f else height / 2f
            val halfMaskWidth = if (isVertical) width / 2f else interpolatedKeyline.size / 2f
            val halfMaskHeight = if (isVertical) interpolatedKeyline.size / 2f else height / 2f
            val maskLeft = centerX - halfMaskWidth
            val maskTop = centerY - halfMaskHeight
            val maskRight = centerX + halfMaskWidth
            val maskBottom = centerY + halfMaskHeight

            // Update carousel item info
            carouselItemDrawInfo.sizeState = interpolatedKeyline.size
            carouselItemDrawInfo.minSizeState = strategyResult.minItemSize
            carouselItemDrawInfo.maxSizeState = strategyResult.maxItemSize
            carouselItemDrawInfo.maskLeftState = maskLeft
            carouselItemDrawInfo.maskTopState = maskTop
            carouselItemDrawInfo.maskRightState = maskRight
            carouselItemDrawInfo.maskBottomState = maskBottom

            // Clip the item
            val shouldClip =
                maskLeft != 0f || maskTop != 0f || maskRight != width || maskBottom != height

            // After clipping, the items will have white space between them. Translate the
            // items to pin their edges together
            var translation = interpolatedKeyline.offset - unadjustedCenter
            if (isOutOfKeylineBounds) {
                // If this item is beyond the first or last keyline, continue to offset the
                // item by cutting its unadjustedOffset according to its masked size.
                val outOfBoundsOffset =
                    (unadjustedCenter - interpolatedKeyline.unadjustedOffset) /
                        interpolatedKeyline.size
                translation += outOfBoundsOffset
            }

            placeable.placeWithLayer(
                0,
                0,
                zIndex = itemZIndex,
                layerBlock = {
                    clip = shouldClip
                    shape = clipShape
                    if (isVertical) {
                        translationY = translation
                    } else {
                        translationX = if (isRtl) -translation else translation
                    }
                },
            )
        }
    }
}

/** Calculates the current scroll offset given item count, sizing, spacing, and snap position. */
internal fun calculateCurrentScrollOffset(state: CarouselState, strategy: Strategy): Float {
    val itemSizeWithSpacing = strategy.itemMainAxisSize + strategy.itemSpacing
    val currentItemScrollOffset =
        (state.pagerState.currentPage * itemSizeWithSpacing) +
            (state.pagerState.currentPageOffsetFraction * itemSizeWithSpacing)
    return currentItemScrollOffset -
        getSnapPositionOffset(strategy, state.pagerState.currentPage, state.pagerState.pageCount)
}

/** Returns the max scroll offset given the item count, sizing, and spacing. */
@VisibleForTesting
internal fun calculateMaxScrollOffset(state: CarouselState, strategy: Strategy): Float {
    val itemCount = state.pagerState.pageCount.toFloat()
    val maxScrollPossible =
        (strategy.itemMainAxisSize * itemCount) + (strategy.itemSpacing * (itemCount - 1))

    return (maxScrollPossible - strategy.availableSpace).coerceAtLeast(0f)
}

/**
 * Returns a float between 0 and 1 that represents how far [unadjustedOffset] is between [before]
 * and [after].
 *
 * @param before the first keyline whose unadjustedOffset is less than [unadjustedOffset]
 * @param after the first keyline whose unadjustedOffset is greater than [unadjustedOffset]
 * @param unadjustedOffset the unadjustedOffset between [before] and [after]'s unadjustedOffset that
 *   a progress value will be returned for
 */
private fun getProgress(before: Keyline, after: Keyline, unadjustedOffset: Float): Float {
    if (before == after) {
        return 1f
    }

    val total = after.unadjustedOffset - before.unadjustedOffset
    return (unadjustedOffset - before.unadjustedOffset) / total
}

/** Contains the default values used by [Carousel]. */
public object CarouselDefaults {

    /** The minimum size that a carousel strategy can choose its small items to be. * */
    public val MinSmallItemSize: Dp = 40.dp

    /** The maximum size that a carousel strategy can choose its small items to be. * */
    public val MaxSmallItemSize: Dp = 56.dp

    internal val AnchorSize = 10.dp

    internal const val MediumLargeItemDiffThreshold = 0.85f
}
