import { env } from '@/lib/env';

import { MS_PER_SECOND } from '../consts';
import { decodeToken } from './decode-token';

/** How long until the token expires; zero or less when it can't be used. */
export const getTokenLifetimeMs = (token: string | null): number => {
  // There is no token to expire when ADFS is skipped.
  if (env.passLogin) {
    return Infinity;
  }

  const exp = decodeToken(token)?.exp;

  return typeof exp === 'number' ? exp * MS_PER_SECOND - Date.now() : 0;
};
