export const IMAGE_TYPES = ['jpeg', 'png', 'gif', 'webp'] as const;

export type ImageType = (typeof IMAGE_TYPES)[number];

export const IMAGE_EXTENSIONS: Record<ImageType, string> = {
  jpeg: 'jpg',
  png: 'png',
  gif: 'gif',
  webp: 'webp',
};

export const UPLOADS_URL_PREFIX = 'uploads';
export const DEFAULT_UPLOADS_DIR = 'uploads';

/**
 * The widths (px) an image can be requested in with `?width=`. An allowlist, so
 * clients can't fill the disk with arbitrary sizes. Keep in sync with
 * IMAGE_THUMB_WIDTH_PX in the client.
 */
export const THUMBNAIL_WIDTHS = [128] as const;

export type ThumbnailWidth = (typeof THUMBNAIL_WIDTHS)[number];

/** Inside the uploads dir; resized copies are cached in a folder per width. */
export const THUMBNAILS_DIR = 'thumbnails';

export const IMAGE_NAME_PATTERN = new RegExp(
  `^[\\w-]+\\.(${Object.values(IMAGE_EXTENSIONS).join('|')})$`,
);

export const THUMBNAIL_WIDTH_PARAM = 'width';

export const THUMBNAIL_WIDTH_VALUES = Object.fromEntries(
  THUMBNAIL_WIDTHS.map((width) => [width, String(width)]),
);

// Helmet defaults to same-origin, which would block the client (another
// origin) from displaying the images.
export const IMAGE_HEADERS = { 'Cross-Origin-Resource-Policy': 'cross-origin' };
