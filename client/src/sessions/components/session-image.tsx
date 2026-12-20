import { type SyntheticEvent, useState } from 'react';

import type { ImageOpener, ViewedImage } from '../types';
import { toApiUrl, toSizedUrl } from '../utils/image-url';
import { IMAGE_PREVIEW_SIZE_PX, IMAGE_SIZE_PX } from './session-image.consts';
import {
  PreviewImage,
  PreviewTooltip,
  Thumbnail,
  ThumbnailButton,
} from './session-image.styles';

export const SessionImage = ({
  src,
  alt,
  onOpen,
}: ViewedImage & { onOpen: ImageOpener }) => {
  const [portrait, setPortrait] = useState(false);

  const thumbSrc = toSizedUrl(toApiUrl(src), IMAGE_SIZE_PX);
  const previewSrc = toSizedUrl(src, IMAGE_PREVIEW_SIZE_PX);

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    setPortrait(naturalHeight > naturalWidth);
  };

  return (
    <PreviewTooltip
      title={<PreviewImage src={previewSrc} alt={alt} portrait={portrait} />}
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
