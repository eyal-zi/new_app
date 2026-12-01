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
