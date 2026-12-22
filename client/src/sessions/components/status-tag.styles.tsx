import { Chip } from '@mui/material';
import { styled } from '@mui/material/styles';

export const StatusChip = styled(Chip)(({ theme }) => ({
  fontSize: theme.typography.body1.fontSize,
}));
