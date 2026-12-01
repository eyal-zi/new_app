import { Alert, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { selectAccessToken, selectSignedOut, useSession } from '@/lib/store';

import { startSignIn } from '../auth/auth';
import { DEFAULT_RETURN_PATH, REQUIRED_GROUP } from '../auth/consts';
import { userManager } from '../auth/user-manager';
import { getAuthStatus } from '../auth/utils/get-auth-status';
import { SigningIn } from './signing-in';
import { AuthContainer } from './unauthorized-route.styles';

export const UnauthorizedRoute = () => {
  const [signingIn, setSigningIn] = useState(false);
  const signedOut = useSession(selectSignedOut);
  const token = useSession(selectAccessToken);
  const isForbidden = getAuthStatus(token) === 'forbidden';

  const relogin = async () => {
    setSigningIn(true);

    try {
      // Forget the current user so a rejected token isn't kept around.
      await userManager.removeUser();
      useSession.getState().setToken(null);
      await startSignIn(DEFAULT_RETURN_PATH);
    } catch {
      // Sign-in couldn't start: stay on this page.
    } finally {
      setSigningIn(false);
    }
  };

  if (signingIn) {
    return <SigningIn />;
  }

  return (
    <AuthContainer maxWidth="sm">
      <Stack spacing={3}>
        <Typography variant="h4">
          {signedOut ? 'Signed out' : 'Unauthorized'}
        </Typography>
        {signedOut ? (
          <Alert severity="info">You have been signed out.</Alert>
        ) : (
          <Alert severity="error">
            {isForbidden
              ? `Your account isn’t a member of the ${REQUIRED_GROUP} group. Contact your administrator to get access.`
              : 'We couldn’t sign you in to your workspace. Try again, or contact your administrator if the problem continues.'}
          </Alert>
        )}
        <Button onClick={relogin} variant="contained">
          {signedOut ? 'Sign in' : 'Relogin'}
        </Button>
      </Stack>
    </AuthContainer>
  );
};
