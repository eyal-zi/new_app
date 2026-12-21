import { useState } from 'react';

import type { ResultSelection, SelectedImage } from '../../types';
import { ResultAccordion } from '../result-accordion/result-accordion';
import { SelectionGrid } from '../selection-grid/selection-grid';

type SelectionItemProps = {
  selection: ResultSelection;
  selectedIds: ReadonlySet<string>;
  onToggleImage: (image: SelectedImage) => void;
};

export const SelectionItem = ({
  selection,
  selectedIds,
  onToggleImage,
}: SelectionItemProps) => {
  // Kept here, not in the grid, which unmounts whenever the accordion closes.
  const [columnsExpanded, setColumnsExpanded] = useState(false);

  const toggleColumnsExpanded = () => setColumnsExpanded((current) => !current);

  return (
    <ResultAccordion title={selection.title}>
      <SelectionGrid
        selectionId={selection.id}
        selectedIds={selectedIds}
        onToggleImage={onToggleImage}
        columnTitles={selection.columnTitles}
        rows={selection.rows}
        expanded={columnsExpanded}
        onToggleExpanded={toggleColumnsExpanded}
      />
    </ResultAccordion>
  );
};
