import { env } from '@/lib/env';

import { PASS_LOGIN_USERNAME, UNIQUE_NAME_EMAIL_INDEX } from '../consts';
import { decodeToken } from './decode-token';

/**
 * The part before the `@` of the email in the token, or `PASS_LOGIN_USERNAME`
 * when `VITE_PASS_LOGIN` skips ADFS.
 */
export const getUsername = (token: string | null): string | undefined => {
  if (env.passLogin) {
    return PASS_LOGIN_USERNAME;
  }

  const names: unknown = decodeToken(token)?.unique_name;

  // Check that this is in fact an array, since the type of `unique_name` is `unknown`. If it isn't, return undefined.
  if (!Array.isArray(names)) {
    return undefined;
  }

  const email: unknown = names[UNIQUE_NAME_EMAIL_INDEX];

  return typeof email === 'string'
    ? email.split('@')[0] || undefined
    : undefined;
};
