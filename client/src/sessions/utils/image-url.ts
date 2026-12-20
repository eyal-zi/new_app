import { env } from '@/lib/env';

import { IMAGE_DPR, IMAGE_SIZE_PARAM } from './image-url.consts';

// Points the image's path at our API, whatever host the original URL names.
export const toApiUrl = (src: string): string => {
  const { pathname } = new URL(src, window.location.href);
  const apiBase = new URL(env.apiUrl, window.location.origin);
  return new URL(pathname, apiBase).href;
};

export const toSizedUrl = (src: string, sizePx: number): string => {
  const url = new URL(src, window.location.href);
  url.searchParams.set(IMAGE_SIZE_PARAM, String(sizePx * IMAGE_DPR));
  return url.href;
};
