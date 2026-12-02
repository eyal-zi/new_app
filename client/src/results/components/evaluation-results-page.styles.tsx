import { Stack } from '@mui/material';
import { styled } from '@mui/material/styles';

import { RESULTS_LIST_INSET, RESULTS_LIST_INSET_NARROW } from '../consts';

export const SetList = styled(Stack)(({ theme }) => ({
  padding: theme.spacing(0, RESULTS_LIST_INSET_NARROW),
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(0, RESULTS_LIST_INSET),
  },
}));
