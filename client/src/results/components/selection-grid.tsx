import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Button } from '@mui/material';
import { Fragment, useState } from 'react';

import {
  EMPTY_CELL_LABEL,
  SELECTION_GRID_COLLAPSED_COLUMNS,
  SELECTION_GRID_MAX_COLUMNS,
  SHOW_LESS_COLUMNS_LABEL,
  SHOW_MORE_COLUMNS_LABEL,
} from '../consts';
import type { GridCell, SelectedImage, SelectionGridRow } from '../types';
import { ScoreCell } from './score-cell';
import { SelectableImage } from './selectable-image';
import {
  ColumnTitle,
  EmptyCell,
  GridRoot,
  GridScroller,
  RowTitle,
  ToggleRow,
} from './selection-grid.styles';

type SelectionGridProps = {
  selectionId: string;
  columnTitles: readonly string[];
  rows: readonly SelectionGridRow[];
  selectedIds: ReadonlySet<string>;
  onToggleImage: (image: SelectedImage) => void;
};

export const SelectionGrid = ({
  selectionId,
  columnTitles,
  rows,
  selectedIds,
  onToggleImage,
}: SelectionGridProps) => {
  const [expanded, setExpanded] = useState(false);

  const collapsible = columnTitles.length > SELECTION_GRID_MAX_COLUMNS;
  const visibleCount =
    collapsible && !expanded
      ? SELECTION_GRID_COLLAPSED_COLUMNS
      : columnTitles.length;

  const toggleExpanded = () => setExpanded((current) => !current);

  const renderColumnTitle = (title: string) => (
    <ColumnTitle key={title} variant="subtitle2">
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
      <RowTitle variant="body2">{row.title}</RowTitle>
      {row.cells
        .slice(0, visibleCount)
        .map((cell, index) => renderCell(row, cell, index))}
    </Fragment>
  );

  return (
    <>
      <GridScroller>
        <GridRoot columns={visibleCount}>
          <span />
          {columnTitles.slice(0, visibleCount).map(renderColumnTitle)}
          {rows.map(renderRow)}
        </GridRoot>
      </GridScroller>
      {collapsible && (
        <ToggleRow>
          <Button
            variant="outlined"
            onClick={toggleExpanded}
            endIcon={expanded ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          >
            {expanded ? SHOW_LESS_COLUMNS_LABEL : SHOW_MORE_COLUMNS_LABEL}
          </Button>
        </ToggleRow>
      )}
    </>
  );
};
