import {
  Box,
  Card,
  cardActionAreaClasses,
  CardContent,
  cardMediaClasses,
  Typography,
} from '@mui/material';
import { type CSSObject, styled, type Theme } from '@mui/material/styles';

import {
  DRAGGING_ATTRIBUTE,
  TILE_ACTION_INSET,
  TILE_HOVER_SHADOW,
  ZOOMED_ATTRIBUTE,
} from './consts';
import { type ImageTileFit } from './types';

const actionArea = `.${cardActionAreaClasses.root}`;
const media = `.${cardMediaClasses.root}`;

// Shared by the media frame and its fallback: takes whatever height the
// caption leaves.
const tileMediaStyles = (theme: Theme): CSSObject => ({
  flex: 1,
  minHeight: 0,
  width: '100%',
  backgroundColor: (theme.vars ?? theme).palette.action.hover,
});

// Wraps the image, so zooming it never spills outside the tile. A zoomed image
// can be dragged (see `useWheelZoom`); touch drags pan it instead of the page.
export const TileMediaFrame = styled('div')(({ theme }) => ({
  ...tileMediaStyles(theme),
  overflow: 'hidden',
  [`&[${ZOOMED_ATTRIBUTE}]`]: {
    cursor: 'grab',
    touchAction: 'none',
    userSelect: 'none',
  },
  [`&[${DRAGGING_ATTRIBUTE}]`]: {
    cursor: 'grabbing',
  },
}));

type TileCardProps = { fit: ImageTileFit };

// Fills its container: the parent decides the tile's size and shape.
export const TileCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'fit',
})<TileCardProps>(({ theme, fit }) => ({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: '100%',
  transition: theme.transitions.create('box-shadow', {
    duration: theme.transitions.duration.short,
  }),
  [`& ${media}`]: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: fit,
    // Zoom (see `useWheelZoom`) is anchored to the top-left corner.
    transformOrigin: '0 0',
  },
  // Keeps the media above the caption.
  [`& ${actionArea}`]: {
    flex: 1,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  // Only interactive tiles react; keyboard focus gets the same feedback.
  [`&:has(${actionArea}:hover), &:has(${actionArea}.${cardActionAreaClasses.focusVisible})`]:
    {
      boxShadow: theme.shadows[TILE_HOVER_SHADOW],
    },
}));

export const TileFallback = styled(Box)(({ theme }) => ({
  ...tileMediaStyles(theme),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: (theme.vars ?? theme).palette.text.disabled,
}));

export const TileAction = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(TILE_ACTION_INSET),
  right: theme.spacing(TILE_ACTION_INSET),
  zIndex: 1,
}));

export const TileCaption = styled(CardContent)(({ theme }) => ({
  flexShrink: 0,
  padding: theme.spacing(1, 1.5),
  '&:last-child': { paddingBottom: theme.spacing(1) },
}));

export const TileCaptionText = styled(Typography)(({ theme }) => ({
  ...theme.typography.body2,
  color: (theme.vars ?? theme).palette.text.secondary,
}));
