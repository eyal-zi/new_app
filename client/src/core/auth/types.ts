export type JwtPayload = {
  /** Expiry time, in seconds since the epoch. */
  exp: number;
  CheckGroup: string;
  unique_name: string[];
};

/**
 * `unauthenticated`: there is no usable token, so the user has to sign in.
 * `forbidden`: signed in, but not in the required group.
 */
export type AuthStatus = 'unauthenticated' | 'forbidden' | 'authorized';

/** Kept by the sign-in library while the user is at the identity provider. */
export type SignInState = {
  returnTo: string;
};
