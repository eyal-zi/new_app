# Authentication

Authentication and authorization happen entirely in the client. The API does not check tokens.

The client signs in with ADFS using the `UserManager` from `oidc-client-ts`, configured through the `VITE_ADFS_*` variables in `client/.env`. Register `<frontend origin>/login/auth` as a redirect URI. For local development, the values in `client/.env.example` use the [mock ADFS service](../../../../mock-adfs/README.md).

A user is logged in only when `utils/get-auth-status.ts` returns `authorized`: they have an access token that has not expired, and its `CheckGroup` claim is exactly `REQUIRED_GROUP`. Use that function for every such check. The token's signature is not verified.

Follow the code in this order:

1. `require-session.ts`: the router guard. Without a usable token it redirects to ADFS; with a token from outside the group it shows Unauthorized.
2. `user-manager.ts`: the ADFS settings. Every token the library loads is saved in the session store.
3. `auth.ts`: starts the redirect and handles the way back.
4. `../pages/login-page.tsx`: the redirect URI. It completes sign-in and returns the user to the page they came from.
5. `session-gate.tsx`: rechecks the session when the token changes or expires.

The session owner is the part before the `@` of the email in `unique_name[1]` (`utils/get-username.ts`).

Set `VITE_PASS_LOGIN=true` to skip ADFS during local development: `getAuthStatus` always returns `authorized`, the session owner is `PASS_LOGIN_USERNAME`, and the `VITE_ADFS_*` variables are not required. It only takes effect when `VITE_APP_ENV=development`, which is set in `client/.env` and not passed to the production image build, so a deployed build does not skip authentication. A warning is logged to the browser console when the flag is on, or when it is set but ignored (for example, an older `client/.env` without `VITE_APP_ENV`).

The bypass is checked in these places; keep them in sync when changing the auth flow: `env.ts` (the flag itself), `auth.ts` (`startSignIn`, `completeSignIn`), `session-gate.tsx` (no expiry timer), `utils/get-auth-status.ts` and `utils/get-username.ts`.

Signing out forgets the token in this app. It does not end the ADFS session, so signing in again may not ask for credentials.
