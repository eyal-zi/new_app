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
 * (100px) is about 1.2x, and a trackpad's many small events add up smoothly.
 */
export const WHEEL_ZOOM_SENSITIVITY = 0.002;
/** Pixels per line, to normalise wheels that report their delta in lines. */
export const WHEEL_ZOOM_LINE_HEIGHT = 16;
