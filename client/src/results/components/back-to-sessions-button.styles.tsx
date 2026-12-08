import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import { createLink } from '@tanstack/react-router';

// Sits at the top of a column layout, so it keeps its own width.
const StyledBackButton = styled(Button)({
  alignSelf: 'flex-start',
});

export const BackButton = createLink(StyledBackButton);
