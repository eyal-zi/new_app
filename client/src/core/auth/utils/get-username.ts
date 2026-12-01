import { UNIQUE_NAME_EMAIL_INDEX } from '../consts';
import { decodeToken } from './decode-token';

/** The part before the `@` of the email in the token. */
export const getUsername = (token: string | null): string | undefined => {
  const names: unknown = decodeToken(token)?.unique_name;

  // A string would be indexable too, and yield a single character.
  if (!Array.isArray(names)) {
    return undefined;
  }

  const email: unknown = names[UNIQUE_NAME_EMAIL_INDEX];

  return typeof email === 'string'
    ? email.split('@')[0] || undefined
    : undefined;
};
