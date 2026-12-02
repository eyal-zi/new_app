import { type ImageTileFit } from './types';

export const DEFAULT_TILE_FIT: ImageTileFit = 'cover';
/** Index into `theme.shadows`. */
export const TILE_HOVER_SHADOW = 6;
/** Inset of the overlaid action from the tile's corner, in theme spacing units. */
export const TILE_ACTION_INSET = 1;
export const HOVER_ZOOM_MIN_SCALE = 1;
export const HOVER_ZOOM_MAX_SCALE = 8;
/** Scale multiplier per wheel tick. */
export const HOVER_ZOOM_STEP = 1.25;
