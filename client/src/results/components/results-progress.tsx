import { Typography } from '@mui/material';

import { PROGRESS_DECIMALS, PROGRESS_LABEL, RUNNING_MESSAGE } from '../consts';
import { ProgressBar, ResultsProgressRoot } from './results-progress.styles';

/**
 * `progress` is in percents (0 to 100). Without it (not a training session, or
 * not known yet) the bar is endless.
 */
type ResultsProgressProps = { progress?: number | null };

export const ResultsProgress = ({ progress }: ResultsProgressProps) => {
  const isKnown = progress !== null && progress !== undefined;
  // `+` drops trailing zeros: 12.5 instead of 12.500.
  const rounded = isKnown ? +progress.toFixed(PROGRESS_DECIMALS) : undefined;

  return (
    <ResultsProgressRoot role="status">
      <Typography>{RUNNING_MESSAGE}</Typography>
      <ProgressBar
        variant={isKnown ? 'determinate' : 'indeterminate'}
        value={rounded}
        aria-label={PROGRESS_LABEL}
      />
      {isKnown && <Typography variant="body2">{rounded}%</Typography>}
    </ResultsProgressRoot>
  );
};
