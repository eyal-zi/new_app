import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const TrainingResultsRoot = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3),
}));

export const Subtitle = styled(Typography)(({ theme }) => ({
  color: (theme.vars ?? theme).palette.text.secondary,
}));

export const RunList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
}));
