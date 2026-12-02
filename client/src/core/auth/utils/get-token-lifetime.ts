import { MS_PER_SECOND } from '../consts';
import { decodeToken } from './decode-token';

/** How long until the token expires; zero or less when it can't be used. */
export const getTokenLifetimeMs = (token: string | null): number => {
  const exp = decodeToken(token)?.exp;

  return typeof exp === 'number' ? exp * MS_PER_SECOND - Date.now() : 0;
};
