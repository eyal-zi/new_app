import type { RunImageDto } from '@/api/generated/model';

import {
  RUN_IMAGE_NUMBER_PATTERN,
  UNNUMBERED_RUN_IMAGE_ORDER,
} from '../consts';

const getImageOrder = ({ image_name }: RunImageDto) => {
  const match = RUN_IMAGE_NUMBER_PATTERN.exec(image_name);

  return match ? Number(match[1]) : UNNUMBERED_RUN_IMAGE_ORDER;
};

/**
 * Orders images named `{number}-someId` by their number, lowest first, so the
 * last one is the highest. Compared as numbers: as text, `9-a` would come
 * after `10-a`. Names without a number go first.
 */
export const sortRunImages = (images: readonly RunImageDto[]) =>
  [...images].sort((a, b) => getImageOrder(a) - getImageOrder(b));
