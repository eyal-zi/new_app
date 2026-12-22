import { Box, Typography } from '@mui/material';
import { useState } from 'react';

import type { RunImagesDto } from '@/api/generated/model';

import { useImageSelection } from '../../hooks/use-image-selection';
import { CompareDialog } from '../compare-dialog/compare-dialog';
import { RunItem } from '../run-item/run-item';
import { SelectionBar } from '../selection-bar/selection-bar';
import { TRAINING_RESULTS_SUBTITLE, TRAINING_RESULTS_TITLE } from './consts';
import {
  RunList,
  Subtitle,
  TrainingResultsRoot,
} from './training-results-page.styles';

/** Results of a completed training session: one expandable item per run. */
export const TrainingResultsPage = ({
  runs,
}: {
  runs: readonly RunImagesDto[];
}) => {
  const selection = useImageSelection();
  const [compareOpen, setCompareOpen] = useState(false);

  const openCompare = () => setCompareOpen(true);
  const closeCompare = () => setCompareOpen(false);

  const renderRun = (run: RunImagesDto) => (
    <RunItem
      key={run.run_id}
      run={run}
      selectedIds={selection.ids}
      onToggleImage={selection.toggle}
    />
  );

  return (
    <TrainingResultsRoot>
      <Box>
        <Typography variant="h4">{TRAINING_RESULTS_TITLE}</Typography>
        <Subtitle>{TRAINING_RESULTS_SUBTITLE}</Subtitle>
      </Box>
      <RunList>{runs.map(renderRun)}</RunList>
      <SelectionBar
        count={selection.images.length}
        onClear={selection.clear}
        onCompare={openCompare}
      />
      <CompareDialog
        open={compareOpen}
        images={selection.images}
        onClose={closeCompare}
      />
    </TrainingResultsRoot>
  );
};
