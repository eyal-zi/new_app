import { Box, Typography } from '@mui/material';

import type { RunImagesDto } from '@/api/generated/model';

import { RunItem } from '../run-item/run-item';
import { VirtualRunList } from '../virtual-run-list/virtual-run-list';
import { TRAINING_RESULTS_SUBTITLE, TRAINING_RESULTS_TITLE } from './consts';
import { useRunViewState } from './hooks/use-run-view-state';
import { Subtitle, TrainingResultsRoot } from './training-results-page.styles';

/** Results of a completed training session: one expandable item per run. */
export const TrainingResultsPage = ({
  runs,
}: {
  runs: readonly RunImagesDto[];
}) => {
  const { expandedIds, showAllIds, toggleExpanded, toggleShowAll } =
    useRunViewState();

  const renderRun = (run: RunImagesDto) => (
    <RunItem
      run={run}
      expanded={expandedIds.has(run.run_id)}
      onToggleExpanded={() => toggleExpanded(run.run_id)}
      showAll={showAllIds.has(run.run_id)}
      onToggleShowAll={() => toggleShowAll(run.run_id)}
    />
  );

  return (
    <TrainingResultsRoot>
      <Box>
        <Typography variant="h4">{TRAINING_RESULTS_TITLE}</Typography>
        <Subtitle>{TRAINING_RESULTS_SUBTITLE}</Subtitle>
      </Box>
      <VirtualRunList runs={runs} renderRun={renderRun} />
    </TrainingResultsRoot>
  );
};
