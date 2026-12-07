import BrokenImageIcon from '@mui/icons-material/BrokenImage';
import { CardActionArea, CardMedia } from '@mui/material';
import { type ReactNode, useState } from 'react';

import { DEFAULT_TILE_FIT } from './consts';
import { useWheelZoom } from './hooks/use-wheel-zoom';
import {
  TileAction,
  TileCaption,
  TileCaptionText,
  TileCard,
  TileFallback,
  TileMediaFrame,
} from './image-tile.styles';
import { type ImageTileFit } from './types';

export type ImageTileProps = {
  src: string;
  /** Required for accessibility; also the accessible name of the tile. */
  alt: string;
  caption?: ReactNode;
  /** Defaults to `cover`, which crops the image to fill the tile. */
  fit?: ImageTileFit;
  /**
   * Zoom the image with the scroll wheel while the pointer is over it, and
   * drag it to pan while zoomed in; double-click resets the zoom. While
   * zoomed, mouse clicks and drags don't trigger `onClick` (the keyboard
   * still does).
   */
  zoomOnWheel?: boolean;
  /** When omitted the tile is rendered as non-interactive. */
  onClick?: () => void;
  /** Overlaid on the top-right corner, e.g. a remove button. */
  action?: ReactNode;
  className?: string;
};

/** An image card that fills its container; the parent sets its size. */
export const ImageTile = ({
  src,
  alt,
  caption,
  fit = DEFAULT_TILE_FIT,
  zoomOnWheel = false,
  onClick,
  action,
  className,
}: ImageTileProps) => {
  // Tracked per src so a new src retries loading without an effect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const handleError = () => setFailedSrc(src);
  const failed = failedSrc === src;
  const { frameRef, targetRef } = useWheelZoom<
    HTMLDivElement,
    HTMLImageElement
  >(zoomOnWheel);

  const media = failed ? (
    <TileFallback role="img" aria-label={alt}>
      <BrokenImageIcon />
    </TileFallback>
  ) : (
    // Clips the zoomed image to the tile. Keyed on `src` so a new image starts
    // unzoomed instead of inheriting the old one's zoom.
    <TileMediaFrame key={src} ref={frameRef}>
      <CardMedia
        ref={targetRef}
        component="img"
        image={src}
        alt={alt}
        loading="lazy"
        onError={handleError}
      />
    </TileMediaFrame>
  );

  return (
    <TileCard className={className} fit={fit}>
      {onClick ? (
        <CardActionArea onClick={onClick}>{media}</CardActionArea>
      ) : (
        media
      )}
      {action && <TileAction>{action}</TileAction>}
      {caption && (
        <TileCaption>
          <TileCaptionText>{caption}</TileCaptionText>
        </TileCaption>
      )}
    </TileCard>
  );
};
