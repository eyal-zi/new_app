import { Accordion } from '@mui/material';
import { styled } from '@mui/material/styles';

export const RunAccordion = styled(Accordion)({
  '&::before': { display: 'none' },
});

export const ToggleRow = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: theme.spacing(1),
}));
