import { type ImageTileFit } from './types';

export const DEFAULT_TILE_FIT: ImageTileFit = 'cover';
/** Index into `theme.shadows`. */
export const TILE_HOVER_SHADOW = 6;
/** Inset of the overlaid action from the tile's corner, in theme spacing units. */
export const TILE_ACTION_INSET = 1;
export const WHEEL_ZOOM_MIN_SCALE = 1;
export const WHEEL_ZOOM_MAX_SCALE = 8;
/**
 * Zoom per wheel delta pixel, as an exponent: a typical mouse wheel notch
 * (100px) is about 1.1x, and a trackpad's many small events add up smoothly.
 */
export const WHEEL_ZOOM_SENSITIVITY = 0.001;
/** Pixels per line, to normalise wheels that report their delta in lines. */
export const WHEEL_ZOOM_LINE_HEIGHT = 16;
/** Set on the media frame while its image is zoomed in, so it can be dragged. */
export const ZOOMED_ATTRIBUTE = 'data-zoomed';
/** Set on the media frame while its zoomed image is being dragged. */
export const DRAGGING_ATTRIBUTE = 'data-dragging';
/**
 * How far, in pixels, the pointer may move while pressed and still count as a
 * click rather than a drag.
 */
export const DRAG_CLICK_TOLERANCE = 4;
