import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

/** Holds the show more / show less button below an item's images. */
export const ToggleRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: theme.spacing(1),
}));
