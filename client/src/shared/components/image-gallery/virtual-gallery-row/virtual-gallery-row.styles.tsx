import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

import { GALLERY_ROW_PADDING, GALLERY_TILE_ASPECT_RATIO } from '../consts';

/**
 * The horizontal scroller. It's a size container so tile widths can be capped
 * to its width (`cqw`).
 */
export const RowScroller = styled(Box)(({ theme }) => ({
  position: 'relative',
  overflowX: 'auto',
  containerType: 'inline-size',
  padding: theme.spacing(GALLERY_ROW_PADDING),
}));

/**
 * Hidden elements whose widths the browser resolves from theme spacing (a CSS
 * expression, not a number), so the virtualizer can work in pixels.
 */
export const Probe = styled('div')({
  position: 'absolute',
  height: 0,
  visibility: 'hidden',
  pointerEvents: 'none',
});

/**
 * As wide as all the tiles together. Auto margins center it when it's narrower
 * than the scroller and collapse to 0 when it overflows, so nothing is clipped.
 */
export const RowTrack = styled(Box)({
  position: 'relative',
  marginInline: 'auto',
});

/** Positioned by the virtualizer. */
export const RowItem = styled(Box)({
  position: 'absolute',
  top: 0,
  left: 0,
  aspectRatio: GALLERY_TILE_ASPECT_RATIO,
});
