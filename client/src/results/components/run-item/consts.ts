/** Captures the leading number of a run image name like `12-someId`. */
export const RUN_IMAGE_NUMBER_PATTERN = /^(\d+)-/;
/** Sort value of an image whose name has no number: before all numbered ones. */
export const UNNUMBERED_RUN_IMAGE_ORDER = -1;
/** Tile width when only the latest image is shown, in theme spacing units. */
export const RUN_LATEST_IMAGE_WIDTH = 50;
/** Tile width when all images are shown, in theme spacing units. */
export const RUN_ALL_IMAGES_WIDTH = 40;
/** Width (px) requested for tile thumbnails: ~2x the largest tile, for sharp high-density screens. */
export const RUN_IMAGE_THUMB_WIDTH_PX = 800;
export const SHOW_LATEST_IMAGE_LABEL = 'Show latest only';
export const getViewAllImagesLabel = (count: number) => `View all (${count})`;
export const NO_RUN_IMAGES_MESSAGE = 'This run has no images.';
