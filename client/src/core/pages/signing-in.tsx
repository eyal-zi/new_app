import { Stack, Typography } from '@mui/material';

import { LoadingState } from '@/shared/ui/states';

import { AuthContainer } from './signing-in.styles';

export const SigningIn = () => {
  return (
    <AuthContainer maxWidth="sm">
      <Stack spacing={3}>
        <Typography variant="h4">Sign in to your workspace</Typography>
        <Typography role="status">Signing you in...</Typography>
        <LoadingState />
      </Stack>
    </AuthContainer>
  );
};
