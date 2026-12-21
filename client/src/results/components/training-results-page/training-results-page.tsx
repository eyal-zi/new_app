import { Box, Typography } from '@mui/material';

import type { RunImagesDto } from '@/api/generated/model';

import { RunItem } from '../run-item/run-item';
import { TRAINING_RESULTS_SUBTITLE, TRAINING_RESULTS_TITLE } from './consts';
import {
  RunList,
  Subtitle,
  TrainingResultsRoot,
} from './training-results-page.styles';

const renderRun = (run: RunImagesDto) => <RunItem key={run.run_id} run={run} />;

/** Results of a completed training session: one expandable item per run. */
export const TrainingResultsPage = ({
  runs,
}: {
  runs: readonly RunImagesDto[];
}) => (
  <TrainingResultsRoot>
    <Box>
      <Typography variant="h4">{TRAINING_RESULTS_TITLE}</Typography>
      <Subtitle>{TRAINING_RESULTS_SUBTITLE}</Subtitle>
    </Box>
    <RunList>{runs.map(renderRun)}</RunList>
  </TrainingResultsRoot>
);
