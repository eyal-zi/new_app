import { useRouter } from '@tanstack/react-router';
import { enqueueSnackbar } from 'notistack';
import { useEffect } from 'react';

import { useSession } from '@/lib/store';

import { completeSignIn } from '../auth/auth';
import { DEFAULT_RETURN_PATH, UNAUTHORIZED_PATH } from '../auth/consts';
import { getAuthStatus } from '../auth/utils/get-auth-status';
import { SigningIn } from './signing-in';

/** Where ADFS redirects back to after sign-in. */
export const LoginPage = () => {
  const router = useRouter();

  useEffect(() => {
    const continueTo = (returnTo: string | null) => {
      if (returnTo !== null) {
        router.history.replace(returnTo);
      }
    };

    const handleFailure = (error: unknown) => {
      // E.g. a used callback URL reopened from history: nothing is wrong.
      if (getAuthStatus(useSession.getState().accessToken) === 'authorized') {
        continueTo(DEFAULT_RETURN_PATH);
        return;
      }

      enqueueSnackbar(
        error instanceof Error ? error.message : 'Sign-in failed',
        { variant: 'error' },
      );
      void router.navigate({ to: UNAUTHORIZED_PATH, replace: true });
    };

    completeSignIn().then(continueTo, handleFailure);
  }, [router]);

  return <SigningIn />;
};
