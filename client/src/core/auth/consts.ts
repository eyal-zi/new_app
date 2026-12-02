export const ADFS_SCOPE = 'openid profile';
/** The authorization code flow, the only one the sign-in library supports. */
export const ADFS_RESPONSE_TYPE = 'code';
/** Where ADFS redirects back to after sign-in. Must match the redirect URI registered in ADFS. */
export const LOGIN_CALLBACK_PATH = '/login/auth';
export const UNAUTHORIZED_PATH = '/unauthorized';

/** Reachable without being signed in. */
export const PUBLIC_PATHS: readonly string[] = [
  LOGIN_CALLBACK_PATH,
  UNAUTHORIZED_PATH,
];

/** Where to go after sign-in when there is no page to return to. */
export const DEFAULT_RETURN_PATH = '/';

/** The group a signed-in user must be in to use the app. */
export const REQUIRED_GROUP = 't_projectname';

/**
 * The session owner when `VITE_PASS_LOGIN` skips ADFS, as there is no token.
 * Everything created in that mode is owned by this user.
 */
export const PASS_LOGIN_USERNAME = 'projectname';

/** The entry of the `unique_name` claim that holds the user's email. */
export const UNIQUE_NAME_EMAIL_INDEX = 1;

export const MS_PER_SECOND = 1000;

/** `setTimeout` fires immediately for delays above this. */
export const MAX_TIMER_DELAY_MS = 2 ** 31 - 1;
