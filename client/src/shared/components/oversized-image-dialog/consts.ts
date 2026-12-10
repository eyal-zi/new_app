import { MAX_IMAGE_LONG_SIDE, MAX_IMAGE_SHORT_SIDE } from '@/shared/constants';

export const TITLE = 'Large image';
export const CONFIRM_LABEL = 'Use anyway';
export const CANCEL_LABEL = 'Discard';
export const getDescription = (
  fileName: string,
  width: number,
  height: number,
) =>
  `${fileName} is ${width} × ${height} px, which is over the limit of ${MAX_IMAGE_SHORT_SIDE} × ${MAX_IMAGE_LONG_SIDE} px (in either orientation). Do you want to use it anyway?`;
