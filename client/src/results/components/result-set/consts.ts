export const RESULT_IMAGE_LABELS = {
  variationa: 'original',
  evaluated: 'evaluated',
} as const;

export const RESULT_COLUMNS = 2;
export const SKELETON_TILE_COUNT = RESULT_COLUMNS;
/** In theme spacing units. */
export const SKELETON_TILE_HEIGHT = 25;
export const getLoadingLabel = (title: string) => `Loading ${title}`;
export const getRunningLabel = (title: string) => `${title} is running`;
