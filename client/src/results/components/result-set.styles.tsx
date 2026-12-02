import { Button, LinearProgress, Skeleton } from '@mui/material';
import { styled } from '@mui/material/styles';

import {
  RESULT_COLUMNS,
  RESULT_GALLERY_MAX_WIDTH,
  SKELETON_TILE_HEIGHT,
} from '../consts';

export const ResultSetRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
}));

/** Caps the gallery so tiles (1:1) stay a sensible size on wide screens. */
export const GalleryFrame = styled('div')(({ theme }) => ({
  width: '100%',
  maxWidth: theme.spacing(RESULT_GALLERY_MAX_WIDTH),
  alignSelf: 'center',
}));

export const RunningBar = styled(LinearProgress)({ width: '100%' });

export const SkeletonGrid = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${RESULT_COLUMNS}, minmax(0, 1fr))`,
  gap: theme.spacing(1),
}));

export const SkeletonTile = styled(Skeleton)(({ theme }) => ({
  height: theme.spacing(SKELETON_TILE_HEIGHT),
  transform: 'none',
}));

export const CancelButton = styled(Button)({ alignSelf: 'flex-start' });
