import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

import {
  SELECTABLE_IMAGE_ASPECT_RATIO,
  SELECTION_GRID_COLUMN_WIDTH,
  SELECTION_GRID_MORE_ICON_SIZE,
  SELECTION_GRID_MORE_STRIP_WIDTH,
  SELECTION_GRID_ROW_TITLE_WIDTH,
} from '../consts';

export const GridScroller = styled('div')({ overflowX: 'auto' });

/** Columns have a fixed width, so images are the same size whatever the column count. */
export const GridRoot = styled('div', {
  shouldForwardProp: (prop) => prop !== 'columns' && prop !== 'hasMore',
})<{ columns: number; hasMore: boolean }>(({ theme, columns, hasMore }) => ({
  display: 'grid',
  // Centers the grid; auto margins collapse to 0 when it overflows, so nothing is clipped.
  width: 'max-content',
  margin: '0 auto',
  gridTemplateColumns: `${theme.spacing(SELECTION_GRID_ROW_TITLE_WIDTH)} repeat(${columns}, ${theme.spacing(SELECTION_GRID_COLUMN_WIDTH)})${hasMore ? ` ${theme.spacing(SELECTION_GRID_MORE_STRIP_WIDTH)}` : ''}`,
  gap: theme.spacing(1),
  alignItems: 'center',
}));

/** Large "…" after the last visible column, centered across every row, hinting that more columns are hidden. */
export const MoreColumnsIndicator = styled(MoreHorizIcon, {
  shouldForwardProp: (prop) => prop !== 'rowCount' && prop !== 'columns',
})<{
  rowCount: number;
  /** Number of visible image columns; the indicator sits right after them. */
  columns: number;
}>(({ theme, rowCount, columns }) => ({
  // Explicit column: items with a definite row are auto-placed first, which would put it in column 1.
  gridColumn: columns + 2,
  gridRow: `1 / span ${rowCount}`,
  alignSelf: 'center',
  justifySelf: 'center',
  fontSize: theme.spacing(SELECTION_GRID_MORE_ICON_SIZE),
  color: (theme.vars ?? theme).palette.text.secondary,
}));

export const ToggleRow = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: theme.spacing(1),
}));

export const ColumnTitle = styled(Typography)({ textAlign: 'center' });

export const RowTitle = styled(Typography)(({ theme }) => ({
  fontWeight: theme.typography.fontWeightMedium,
}));

export const EmptyCell = styled('div')(({ theme }) => ({
  aspectRatio: SELECTABLE_IMAGE_ASPECT_RATIO,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: (theme.vars ?? theme).palette.text.disabled,
}));
