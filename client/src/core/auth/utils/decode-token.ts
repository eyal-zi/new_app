import { jwtDecode } from 'jwt-decode';

import type { JwtPayload } from '../types';

/**
 * Reads the claims without verifying the signature, which the browser can't do
 * in a way that matters. Returns null for anything that isn't a JWT.
 */
export const decodeToken = (token: string | null): JwtPayload | null => {
  if (!token) {
    return null;
  }

  try {
    return jwtDecode<JwtPayload | null>(token);
  } catch {
    return null;
  }
};
