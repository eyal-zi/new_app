import { useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';

import { env } from '@/lib/env';
import { selectAccessToken, selectSignedOut, useSession } from '@/lib/store';

import { SigningIn } from '../pages/signing-in';
import { MAX_TIMER_DELAY_MS } from './consts';
import { getAuthStatus } from './utils/get-auth-status';
import { getTokenLifetimeMs } from './utils/get-token-lifetime';

export const SessionGate = ({ children }: { children: React.ReactNode }) => {
  const token = useSession(selectAccessToken);
  const signedOut = useSession(selectSignedOut);
  const router = useRouter();
  const isAuthorized = getAuthStatus(token) === 'authorized';

  useEffect(() => {
    // Deliberate sign-out navigates itself.
    if (signedOut) {
      return;
    }

    // Reruns the route guard, which signs in again or rejects the user.
    const recheckSession = () => void router.invalidate();

    if (!isAuthorized) {
      recheckSession();
      return;
    }

    // There is no token when ADFS is skipped, so its lifetime is zero and the
    // timer below would recheck on every tick, looping forever.
    if (env.passLogin) {
      return;
    }

    const timer = window.setTimeout(
      recheckSession,
      Math.min(getTokenLifetimeMs(token), MAX_TIMER_DELAY_MS),
    );

    return () => window.clearTimeout(timer);
  }, [token, signedOut, isAuthorized, router]);

  if (!isAuthorized) {
    return <SigningIn />;
  }

  return <>{children}</>;
};
