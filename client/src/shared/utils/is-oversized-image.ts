import { MAX_IMAGE_LONG_SIDE, MAX_IMAGE_SHORT_SIDE } from '@/shared/constants';

/** Whether an image is over the size limit, in either orientation. */
export const isOversizedImage = ({
  width,
  height,
}: {
  width: number;
  height: number;
}) =>
  Math.max(width, height) > MAX_IMAGE_LONG_SIDE ||
  Math.min(width, height) > MAX_IMAGE_SHORT_SIDE;
