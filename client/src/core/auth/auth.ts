import { env } from '@/lib/env';
import { useSession } from '@/lib/store';

import { DEFAULT_RETURN_PATH } from './consts';
import type { SignInState } from './types';
import { userManager } from './user-manager';
import { getAuthStatus } from './utils/get-auth-status';

let redirecting: Promise<void> | null = null;

/** Sends the browser to ADFS. Concurrent calls share one redirect. */
export const startSignIn = (returnTo: string): Promise<void> => {
  // Nothing to sign in to: reload the page, which also resets the in-memory
  // signed-out state.
  if (env.passLogin) {
    window.location.assign(returnTo);

    // Never settles: the page reloads, as with the ADFS redirect.
    return new Promise<void>(() => {});
  }

  if (!redirecting) {
    const state: SignInState = { returnTo };

    redirecting = userManager.signinRedirect({ state }).finally(() => {
      redirecting = null;
    });
  }

  return redirecting;
};

const loginCallback = async (): Promise<string | null> => {
  const user = await userManager.signinCallback();

  // A silent renewal runs in a hidden frame and has nowhere to navigate to.
  if (!user) {
    return null;
  }

  // Accepting such a token would send the user straight back to ADFS, forever.
  if (getAuthStatus(user.access_token) === 'unauthenticated') {
    throw new Error('Sign-in returned an invalid or expired token');
  }

  useSession.getState().setToken(user.access_token);
  useSession.getState().clearSignedOut();

  const state = user.state as SignInState | undefined;
  return state?.returnTo ?? DEFAULT_RETURN_PATH;
};

let completing: Promise<string | null> | null = null;

/**
 * Handles the redirect back from ADFS and returns the page to continue to.
 * Concurrent calls share one attempt, as the response can only be used once.
 */
export const completeSignIn = (): Promise<string | null> => {
  // There is no ADFS response to handle: the library has no settings to use.
  if (env.passLogin) {
    return Promise.resolve(DEFAULT_RETURN_PATH);
  }

  if (!completing) {
    completing = loginCallback().finally(() => {
      completing = null;
    });
  }

  return completing;
};
