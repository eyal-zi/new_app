# Full-stack project base

Clone this repository to start a project with ADFS sign-in, an API, a database, and a working example screen. Replace the example UI with your own pages while keeping the infrastructure.

The stack is React/Vite, Material UI, TanStack Router and Query, Zustand, NestJS, PostgreSQL, and Drizzle. npm workspaces and Turborepo manage the client and API together.

## Start locally

Install Node.js 24 and Docker with Docker Compose. Start Docker before running the commands below.

From the repository root, install dependencies and create your local environment files:

```sh
npm ci
```

PowerShell:

```powershell
Copy-Item api/.env.example api/.env
Copy-Item client/.env.example client/.env
```

macOS/Linux:

```sh
cp api/.env.example api/.env
cp client/.env.example client/.env
```

Copy these files only on first setup; keep your existing settings when updating a project. Real `.env` files are ignored by Git.

The `VITE_ADFS_*` values in `client/.env.example` point at the local mock ADFS service, so no changes are needed for development. The client does not start without them, unless `VITE_PASS_LOGIN=true` skips ADFS for local development (only with `VITE_APP_ENV=development`, which is never set in production builds). If you already have a `client/.env`, copy these values into it, or use your own ADFS (see [Connect ADFS](#connect-adfs)).

Start the development stack:

```sh
npm run docker:dev
```

Compose starts PostgreSQL, applies committed migrations, and starts the API, client, and separate mock ADFS service.

| Service                   | Address                    |
| ------------------------- | -------------------------- |
| Frontend                  | http://localhost:5173      |
| API documentation         | http://localhost:3000/docs |
| Mock ADFS                 | http://localhost:4000      |
| PostgreSQL from your host | localhost:5432             |

Open the frontend. It redirects to the mock ADFS sign-in page, which accepts any nonblank username and password.

Source edits under `client/src` and `api/src` are mounted into development containers. After changing environment values, rerun `npm run docker:dev` to recreate the affected containers. Dependency or Dockerfile changes require rebuilding, which this command also does.

Stop development containers with `npm run docker:down`. The database stays in its Docker volume.

## What to keep and what to replace

```text
api/
  src/auth/             Example user schema/repository
  src/database/         Database connection
  src/common/           Logging and request context
  openapi.json          Generated API contract
client/src/
  app/                  Root providers and route registration
  core/auth/            ADFS sign-in and session checks
  core/pages/           Sign-in, Login callback, Unauthorized, and Not Found pages
  demo/                 Replaceable example layout and UI components
  shared/ui/            Loading and error states used by core screens
  shared/constants.ts   Shared client constants
  lib/                  Theme, environment, query client, and session store
  api/                  Axios setup and generated API client
mock-adfs/              Separate local mock identity provider
```

Keep `app/`, `core/`, `lib/`, and `api/` as the starting infrastructure. Customize the theme in `client/src/lib/theme.ts` and adjust the core page appearance as needed.

Everything under `client/src/demo/` is example UI. It includes the navigation layout, empty state, and logout confirmation dialog. No core page imports from this folder.

## Replace the demo with your project

1. Create your own pages and, if needed, a layout outside `demo/`.
2. Open `client/src/app/router.tsx`. Replace the `Layout` import and the clearly marked demo route definitions with your own components and routes.
3. Update `root.addChildren(...)` to register your replacement routes. Keep `loginRoute` and `unauthorizedRoute` registered.
4. Delete `client/src/demo/` once nothing imports it.
5. Rename the project metadata in the package files, update application text and theme, and set `LOG_SERVICE_NAME` in `api/.env`.
6. Run `npm run typecheck` and `npm run build`.

Keep the root route's `beforeLoad: requireSession`. It protects all child routes by default, including new pages. `/login/auth` and `/unauthorized` are the explicit exceptions: ADFS redirects back to the first, and the second lets a failed sign-in display its recovery button. A pathless layout route only provides layout; authentication comes from the root.

The demo layout also contains example logout handling. If your new layout needs it, carry it over when replacing the layout.

See [the demo removal guide](client/src/demo/README.md).

## Connect ADFS

Authentication and authorization happen entirely in the client, using the `UserManager` from `oidc-client-ts`. Set these in `client/.env`:

```dotenv
VITE_ADFS_AUTHORITY=https://adfs.example.com/adfs
VITE_ADFS_CLIENT_ID=your-client-id
VITE_ADFS_CLIENT_SECRET=your-client-secret
```

In ADFS, register `<frontend origin>/login/auth` (for development, `http://localhost:5173/login/auth`) as a redirect URI, and allow the frontend origin to call ADFS from the browser (CORS). The client always requests the `openid profile` scope with the authorization code flow (`code` response type); both are set in `client/src/core/auth/consts.ts`. The PKCE step of that flow needs HTTPS or `localhost`.

All `VITE_` values, **including the client secret**, are compiled into the browser bundle, so anyone who can load the app can read them.

The access token must carry these claims:

| Claim         | Use                                                                                     |
| ------------- | --------------------------------------------------------------------------------------- |
| `exp`         | Expiry, in seconds since the epoch                                                      |
| `CheckGroup`  | Must be exactly `t_projectname` (`REQUIRED_GROUP` in `client/src/core/auth/consts.ts`)  |
| `unique_name` | Index 1 holds the email; the part before `@` is the username, used as the session owner |

> **The API is unprotected.** It does not check tokens, so anyone who can reach it can read, create, and delete sessions, and choose any session owner. The client checks only control what the app shows. Restrict network access to the API, or add server-side token verification, before exposing it.

`CLIENT_ORIGIN` in `api/.env` controls API CORS. CORS only restricts browsers; it is not access control.

For the relevant files, see [the authentication guide](client/src/core/auth/README.md) and [the mock service guide](mock-adfs/README.md).

## Environment settings

The example files are configured for development **inside Docker**:

| Setting           | File          | Purpose                                                     |
| ----------------- | ------------- | ----------------------------------------------------------- |
| `DATABASE_URL`    | `api/.env`    | PostgreSQL connection; Docker hostname is `db`              |
| `CLIENT_ORIGIN`   | `api/.env`    | Allowed frontend origin                                     |
| `PORT`            | `api/.env`    | API port; default 3000                                      |
| `API_PUBLIC_URL`  | `api/.env`    | Browser-reachable API address used in upload links          |
| `VITE_API_URL`    | `client/.env` | API address as the browser reaches it                       |
| `VITE_APP_ENV`    | `client/.env` | `development` in the example; unset in deployed builds      |
| `VITE_ADFS_*`     | `client/.env` | ADFS sign-in settings; see [Connect ADFS](#connect-adfs)    |
| `VITE_PASS_LOGIN` | `client/.env` | `true` skips ADFS sign-in; needs `VITE_APP_ENV=development` |

PostgreSQL development credentials are defined in `docker-compose-dev.yml`: user `user`, password `password`, database `app`. Keep them consistent with `DATABASE_URL`. Initialization settings only apply when the database volume is first created.

### Run applications on your host

To use local Node processes with PostgreSQL in Docker:

1. Set `DATABASE_URL=postgres://user:password@localhost:5432/app` in `api/.env`.
2. Start the database and apply migrations:

```sh
docker compose -f docker-compose-dev.yml up -d db
npm run db:migrate -w api
```

3. In one terminal, run `npm run dev:adfs`.
4. In another terminal, run `npm run dev` to start the client and API.

The host-side migration command uses the host database address from `api/.env`. For the full Docker setup instead, keep the Docker addresses and run migrations with `docker compose -f docker-compose-dev.yml run --rm migrate`.

Restart host processes after changing environment settings.

## Add API features and database changes

Use feature modules with controllers, services, and repositories. Controllers describe and validate requests; services implement business rules; repositories own database queries. Register new modules with the application module.

API routes are public: the API has no authentication. See [Connect ADFS](#connect-adfs).

After editing the Drizzle schema:

```sh
npm run db:generate -w api
```

Review and commit the generated migration, then apply it to your development database. Docker startup applies committed migrations automatically.

After changing API endpoints or DTOs:

```sh
npm run generate
```

This exports OpenAPI and regenerates the Axios client and TanStack Query helpers. Commit `api/openapi.json` and `client/src/api/generated/`; edit the API definitions rather than the generated files.

Use `@/` aliases within each application. API ESM imports use `.js` extensions. Nest-injected dependencies and validated DTOs need runtime imports for decorator metadata.

## Everyday commands

Run these from the repository root unless a workspace is specified.

| Command                    | Purpose                                                   |
| -------------------------- | --------------------------------------------------------- |
| `npm run docker:dev`       | Build and start the complete development stack            |
| `npm run docker:down`      | Stop the development stack, preserving database data      |
| `npm run docker:logs`      | Follow development logs                                   |
| `npm run dev`              | Run client and API on the host; start the mock separately |
| `npm run typecheck`        | Check both workspaces                                     |
| `npm run lint`             | Check lint rules                                          |
| `npm run lint:work`        | Apply automatic lint fixes                                |
| `npm run format:check`     | Check formatting                                          |
| `npm run format:work`      | Apply formatting                                          |
| `npm run build`            | Build client and API                                      |
| `npm run generate`         | Regenerate OpenAPI and the frontend API client            |
| `npm run test:adfs`        | Run the mock provider tests                               |
| `npm run docker:prod`      | Build and start production Compose                        |
| `npm run docker:prod:down` | Stop production Compose                                   |
| `npm run docker:prod:logs` | Follow production logs                                    |

`npm run format` currently checks formatting, just like `format:check`. Use `format:work` to change files. VS Code's recommended ESLint and Prettier extensions provide formatting and fixes on save.

Root workspace tasks run through Turborepo. Use `npm run build -w api` or `npm run typecheck -w client` to target one workspace. Test runner scripts also exist for unit, end-to-end, and integration tests; add project tests as you build features. Runner configuration alone does not imply existing coverage.

## Logging

Rename `LOG_SERVICE_NAME` for each cloned project. `LOG_LEVEL` defaults to `info`; `LOG_FORMAT` defaults to readable output in development and ECS JSON in production. Set it explicitly to `pretty` or `ecs` if needed. ECS output can be collected by Elastic Agent/Filebeat; configure the collector separately.

Use Nest's contextual `Logger` in your services; the shared logging module forwards it to Winston. HTTP completion logs include status, duration, and request ID. Automatic HTTP logs omit headers, bodies, tokens, cookies, and query strings. Keep credentials and tokens out of custom log messages too. Extend logging in `api/src/common/logger.ts` and `logging.module.ts`.

## Deploy a cloned project

Production Compose starts PostgreSQL, migrations, the API, and the compiled frontend. It does **not** start the mock ADFS service.

Before deploying:

1. Register the production redirect URI in ADFS, as described above.
2. Configure production API settings: `NODE_ENV=production`, your public HTTPS `CLIENT_ORIGIN`, and the production `DATABASE_URL`.
3. Replace the example PostgreSQL credentials in `docker-compose.yml` and keep the connection URL consistent.
4. Supply `VITE_API_URL` and the `VITE_ADFS_*` values **when building the frontend**. These values are compiled into the browser bundle; restarting its static server does not change them.
5. Expose the API and the client over HTTPS, for example on separate hostnames. The browser calls the API directly at `VITE_API_URL`, so set `CLIENT_ORIGIN` to the frontend's origin and `API_PUBLIC_URL` to the API's public address. The static client server provides SPA fallback but does not proxy API requests.
6. Review migrations and configure database backups before starting the deployment.

Production Compose passes the `VITE_ADFS_*` build arguments from your shell or a root `.env` file; `client/.env` is excluded from Docker builds. The client Dockerfile also accepts `VITE_API_URL`, which Compose leaves at its default.

Run `npm run docker:prod` after configuring the build and environment. Default host ports are 3000 on loopback for the API and 8080 for the frontend. An ingress on the Compose network can use `api:3000` and `client:8080`. PostgreSQL is not published by production Compose.

When removing the mock entirely, remove `mock-adfs/` and `api/test/mock-adfs.ts`, its root npm scripts, its development Compose service, and the API service's `depends_on` entry for it. Point the `VITE_ADFS_*` values at your ADFS.

Choose a project license, update package metadata and deployment naming, and configure monitoring for your environment.
