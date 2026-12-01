import { redirect } from '@tanstack/react-router';

import { useSession } from '@/lib/store';

import { startSignIn } from './auth';
import { PUBLIC_PATHS, UNAUTHORIZED_PATH } from './consts';
import { getAuthStatus } from './utils/get-auth-status';

export const requireSession = async ({
  location,
  abortController,
}: {
  location: { pathname: string; href: string };
  abortController: AbortController;
}) => {
  if (PUBLIC_PATHS.includes(location.pathname.replace(/\/+$/, ''))) {
    return;
  }

  const { accessToken, signedOut } = useSession.getState();

  if (signedOut) {
    throw redirect({ to: UNAUTHORIZED_PATH, replace: true });
  }

  const status = getAuthStatus(accessToken);

  if (status === 'authorized') {
    return;
  }

  if (status === 'unauthenticated') {
    try {
      // Normally never settles: the browser leaves for ADFS.
      await startSignIn(location.href);
    } catch {
      if (abortController.signal.aborted) {
        return;
      }
    }
  }

  throw redirect({ to: UNAUTHORIZED_PATH, replace: true });
};
