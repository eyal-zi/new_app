import type { RunImageDto } from '@/api/generated/model';

import { RUN_IMAGE_NUMBER_PATTERN, UNNUMBERED_RUN_IMAGE } from '../consts';

const getImageNumber = ({ image_name }: RunImageDto) => {
  const match = RUN_IMAGE_NUMBER_PATTERN.exec(image_name);

  return match ? Number(match[1]) : UNNUMBERED_RUN_IMAGE;
};

/**
 * Orders images named `{number}-someId` by their number, lowest first, so the
 * last one is the highest. Compared as numbers: as text, `9-a` would come
 * after `10-a`. Names without a number go first.
 */
export const sortRunImages = (images: readonly RunImageDto[]) =>
  [...images].sort((a, b) => getImageNumber(a) - getImageNumber(b));
