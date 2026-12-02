# Mock external ADFS service

This standalone Node service is a local stand-in for ADFS on port 4000. It supports the authorization code flow with PKCE that the client runs through `oidc-client-ts`. It has no dependency on the main API and does not need npm packages, a database, or a shared secret.

From the repository root, run `npm run dev:adfs`. It loads `api/.env`. Development Compose starts it automatically.

Configuration:

- `MOCK_ADFS_PORT`: listening port, default `4000`.
- `CLIENT_ORIGIN`: the frontend origin, default `http://localhost:5173`. The only accepted redirect URI is `<CLIENT_ORIGIN>/login/auth`, and only this origin may call the service from the browser.

The `VITE_ADFS_*` values in `client/.env.example` point the client at this service.

| Endpoint                                     | Purpose                                                  |
| -------------------------------------------- | -------------------------------------------------------- |
| `GET /adfs/.well-known/openid-configuration` | Discovery document that the client reads first           |
| `GET /adfs/oauth2/authorize`                 | Sign-in form                                             |
| `POST /adfs/oauth2/authorize`                | Called by the form; returns the redirect URL with a code |
| `POST /adfs/oauth2/token`                    | Exchanges the code and its PKCE verifier for tokens      |
| `GET /health`                                | Health check                                             |

The form accepts any nonblank username and password, and the client may send any nonblank client ID and secret. **Cancel** returns to the client with `access_denied`. A code works once and expires after a minute.

Tokens last one hour and carry these claims, besides the standard ones:

- `exp`: expiry, in seconds since the epoch.
- `CheckGroup`: the form's **Group** field, `t_projectname` by default. Change it to try a user without access.
- `unique_name`: `["MOCK\\<name>", "<email>"]`. A username containing `@` is used as the email; otherwise the email is `<username>@mock.local`.

Tokens are signed with a random key that changes on every start. Nothing verifies the signature.

The sign-in page can't be framed, so the client's silent renewal fails and it redirects to the form again when the token expires. The service keeps no sign-in session of its own and has no logout or refresh tokens.

This service is a local development mock. Do not deploy it as a real credentials provider.

Run `npm run test:adfs` from the repository root to check the sign-in flow, the token claims, and request validation.
