import { env } from '@/lib/env';

import { REQUIRED_GROUP } from '../consts';
import type { AuthStatus } from '../types';
import { decodeToken } from './decode-token';
import { getTokenLifetimeMs } from './get-token-lifetime';

/**
 * The only check of whether the user is logged in: having a token is not
 * enough, it must be unexpired and carry the required group. Always
 * `authorized` when `VITE_PASS_LOGIN` skips ADFS.
 */
export const getAuthStatus = (token: string | null): AuthStatus => {
  if (env.passLogin) {
    return 'authorized';
  }

  if (getTokenLifetimeMs(token) <= 0) {
    return 'unauthenticated';
  }

  return decodeToken(token)?.CheckGroup === REQUIRED_GROUP
    ? 'authorized'
    : 'forbidden';
};
