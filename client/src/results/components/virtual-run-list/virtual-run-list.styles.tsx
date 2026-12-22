import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const RunListRoot = styled(Box)({ position: 'relative', width: '100%' });

/** Positioned by the virtualizer; the padding is the gap to the next run. */
export const RunListItem = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  paddingBottom: theme.spacing(1),
}));
