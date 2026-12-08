import { Typography } from '@mui/material';

import type { SessionStatus } from '@/api/generated/model';

import { SESSION_STATUS_COLORS } from '../consts';
import { formatPercent } from '../utils/format';
import { ProgressBar, ProgressCellRoot } from './progress-cell.styles';

/** `value` is in percents, from 0 to 100. */
export const ProgressCell = ({
  value,
  status,
}: {
  value?: number | null;
  status: SessionStatus;
}) => {
  if (value === null || value === undefined) {
    return null;
  }

  return (
    <ProgressCellRoot>
      <ProgressBar
        variant="determinate"
        value={value}
        color={SESSION_STATUS_COLORS[status]}
      />
      <Typography variant="body2">{formatPercent(value)}</Typography>
    </ProgressCellRoot>
  );
};
