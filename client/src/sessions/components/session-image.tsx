import { type SyntheticEvent, useState } from 'react';

import type { ImageOpener, ViewedImage } from '../types';
import {
  IMAGE_THUMB_WIDTH_PARAM,
  IMAGE_THUMB_WIDTH_PX,
} from './session-image.consts';
import {
  PreviewImage,
  PreviewTooltip,
  Thumbnail,
  ThumbnailButton,
} from './session-image.styles';

const toThumbnailUrl = (url: string): string =>
  `${url}${url.includes('?') ? '&' : '?'}${IMAGE_THUMB_WIDTH_PARAM}=${IMAGE_THUMB_WIDTH_PX}`;

export const SessionImage = ({
  src,
  alt,
  onOpen,
}: ViewedImage & { onOpen: ImageOpener }) => {
  const [portrait, setPortrait] = useState(false);

  const thumbSrc = toThumbnailUrl(src);

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    setPortrait(naturalHeight > naturalWidth);
  };

  return (
    <PreviewTooltip
      title={<PreviewImage src={src} alt={alt} portrait={portrait} />}
      placement="top"
      disableInteractive
    >
      <ThumbnailButton
        aria-label={`View ${alt} full screen`}
        onClick={() => onOpen({ src, alt })}
      >
        <Thumbnail
          variant="rounded"
          src={thumbSrc}
          alt={alt}
          slotProps={{ img: { onLoad: handleLoad } }}
        />
      </ThumbnailButton>
    </PreviewTooltip>
  );
};
