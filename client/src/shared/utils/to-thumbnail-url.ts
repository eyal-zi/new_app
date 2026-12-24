import { IMAGE_THUMB_WIDTH_PARAM } from '@/shared/constants';

/**
 * The URL of a smaller version of the image, for display only. Pass a `width`
 * (px) of about twice the displayed size to stay sharp on high-density screens.
 */
export const toThumbnailUrl = (url: string, width: number): string =>
  `${url}${url.includes('?') ? '&' : '?'}${IMAGE_THUMB_WIDTH_PARAM}=${width}`;
