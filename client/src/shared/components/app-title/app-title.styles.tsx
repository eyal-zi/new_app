import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

// Grows to push the toolbar actions to the end.
export const AppTitleRoot = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  flexGrow: 1,
  minWidth: 0,
}));

export const AppIcon = styled('img')(({ theme }) => ({
  width: theme.spacing(4),
  height: theme.spacing(4),
  flexShrink: 0,
}));
