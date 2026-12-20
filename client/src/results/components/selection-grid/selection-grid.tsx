import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Button } from '@mui/material';
import { Fragment, useId } from 'react';

import type { GridCell, SelectedImage, SelectionGridRow } from '../../types';
import { ScoreCell } from '../score-cell/score-cell';
import { SelectableImage } from '../selectable-image/selectable-image';
import { ToggleRow } from '../toggle-row/toggle-row.styles';
import {
  EMPTY_CELL_LABEL,
  SELECTION_GRID_MAX_COLUMNS,
  SHOW_LESS_COLUMNS_LABEL,
  SHOW_MORE_COLUMNS_LABEL,
} from './consts';
import {
  ColumnTitle,
  EmptyCell,
  GridRoot,
  GridScroller,
  MoreColumnsIndicator,
  RowTitle,
} from './selection-grid.styles';

type SelectionGridProps = {
  selectionId: string;
  columnTitles: readonly string[];
  rows: readonly SelectionGridRow[];
  selectedIds: ReadonlySet<string>;
  onToggleImage: (image: SelectedImage) => void;
  /** Whether the columns beyond the maximum are shown. */
  expanded: boolean;
  onToggleExpanded: () => void;
};

export const SelectionGrid = ({
  selectionId,
  columnTitles,
  rows,
  selectedIds,
  onToggleImage,
  expanded,
  onToggleExpanded,
}: SelectionGridProps) => {
  const gridId = useId();

  const collapsible = columnTitles.length > SELECTION_GRID_MAX_COLUMNS;
  const visibleColumnCount =
    collapsible && !expanded ? SELECTION_GRID_MAX_COLUMNS : columnTitles.length;

  const hiddenColumnCount = columnTitles.length - visibleColumnCount;

  const visibleColumns = <T,>(items: readonly T[]) =>
    items.slice(0, visibleColumnCount);

  const renderColumnTitle = (title: string) => (
    <ColumnTitle key={title} variant="subtitle1">
      {title}
    </ColumnTitle>
  );

  const renderCell = (row: SelectionGridRow, cell: GridCell, index: number) => {
    const id = `${selectionId}:${row.id}:${index}`;

    if (cell.type === 'empty') {
      return <EmptyCell key={id}>{EMPTY_CELL_LABEL}</EmptyCell>;
    }

    if (cell.type === 'score') {
      return <ScoreCell key={id} score={cell.score} />;
    }

    const image: SelectedImage = {
      id,
      src: cell.url,
      label: `${row.title} - ${columnTitles[index]}`,
    };

    return (
      <SelectableImage
        key={id}
        image={image}
        selected={selectedIds.has(id)}
        onToggle={onToggleImage}
      />
    );
  };

  const renderRow = (row: SelectionGridRow) => (
    <Fragment key={row.id}>
      <RowTitle variant="body1">{row.title}</RowTitle>
      {visibleColumns(row.cells).map((cell, index) =>
        renderCell(row, cell, index),
      )}
    </Fragment>
  );

  return (
    <>
      <GridScroller>
        <GridRoot
          id={gridId}
          columns={visibleColumnCount}
          hasMore={hiddenColumnCount > 0}
        >
          <span />
          {visibleColumns(columnTitles).map(renderColumnTitle)}
          {hiddenColumnCount > 0 && (
            <MoreColumnsIndicator
              rowCount={rows.length + 1}
              columns={visibleColumnCount}
              aria-hidden
            />
          )}
          {rows.map(renderRow)}
        </GridRoot>
      </GridScroller>
      {collapsible && (
        <ToggleRow>
          <Button
            variant="outlined"
            onClick={onToggleExpanded}
            aria-expanded={expanded}
            aria-controls={gridId}
            endIcon={expanded ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          >
            {expanded
              ? SHOW_LESS_COLUMNS_LABEL
              : `${SHOW_MORE_COLUMNS_LABEL} (${hiddenColumnCount})`}
          </Button>
        </ToggleRow>
      )}
    </>
  );
};
