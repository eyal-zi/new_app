import { Box, Stack, Typography } from '@mui/material';

import type { RunImagesDto } from '@/api/generated/model';

import { RunItem } from '../run-item/run-item';
import { TRAINING_RESULTS_SUBTITLE, TRAINING_RESULTS_TITLE } from './consts';

const renderRun = (run: RunImagesDto) => <RunItem key={run.run_id} run={run} />;

/** Results of a completed training session: one expandable item per run. */
export const TrainingResultsPage = ({
  runs,
}: {
  runs: readonly RunImagesDto[];
}) => (
  <Stack spacing={3}>
    <Box>
      <Typography variant="h4">{TRAINING_RESULTS_TITLE}</Typography>
      <Typography color="text.secondary">
        {TRAINING_RESULTS_SUBTITLE}
      </Typography>
    </Box>
    <Stack spacing={1}>{runs.map(renderRun)}</Stack>
  </Stack>
);
