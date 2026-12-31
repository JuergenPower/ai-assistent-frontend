# Applied AI Lab

React and TypeScript frontend for Applied AI Lab. The frontend provides the interface for submitting technical questions and viewing investigation results.

## Requirements

- Node.js
- npm

## Getting started

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

On Windows, copy the example configuration before starting the dev server:

```powershell
Copy-Item .env.example .env.local
```

The example configuration uses a mock backend, so the app can be tried without
the API running. The mock accepts any username and password that meet the form
length limits and stores only the username in this tab's session storage. Sign
in as `admin` in mock mode to see the admin-only navigation. Mock user-management
changes last only until the page reloads. The mock does not authenticate
against a server. To call the real backend, set `VITE_BACKEND_MODE=real` and set
`VITE_API_BASE_URL` in `.env.local` to its origin, for example
`http://127.0.0.1:8000`. These values are included in the frontend build and
must not contain secrets.

## Authentication

Sign in with a username (1–100 characters) and password (8–32 characters).
The backend sets an HttpOnly session cookie; the frontend restores the session
after a reload and keeps its CSRF token in memory for state-changing requests.
Signing out invalidates the session. A missing or expired session requires
signing in again.

## Pages and authorization

- `/login` is the public login page.
- `/chat` and `/briefings` require a valid session.
- `/admin/users` requires a valid session and admin rights.

The admin user page calls `GET` and `POST /api/users` and
`DELETE /api/users/{user_id}`. New accounts are regular users unless the
administrator checkbox is selected. The backend must enforce administrator
access and prevent self-deletion; the frontend also disables the delete action
for the current user.


## Available scripts

- `npm run dev` starts the local development server.
- `npm run build` runs the TypeScript project checks and creates a production build in `dist/`.
- `npm run lint` checks the source with Oxlint.
- `npm test` runs the backend-client tests with Node.js 22.6 or later.
- `npm run preview` serves the production build locally.

## Container image

The multi-stage `Dockerfile` builds the frontend with Node.js and serves the
static production files with Nginx. The GitHub Actions workflow publishes
`ghcr.io/<owner>/<repository>` with a commit SHA tag and a `latest` tag for
pushes to the default branch. The production build uses the real backend client
and a relative `/api` path, so the reverse proxy should route `/api/` requests
to the backend service.

## Project structure

- `src/main.tsx` creates the React root and renders the application.
- `src/App.tsx` defines the application routes.
- `src/contexts/BackendProvider.tsx` creates and shares the backend client.
- `src/contexts/AuthProvider.tsx` restores and manages the authenticated session;
  `src/contexts/auth.ts` defines the auth context and its `useAuth` hook.
- `src/layouts/` and `src/pages/` contain the shared signed-in layout and route
  pages.
- `src/components/` contains the chat UI, reusable panels, and route guards.
- `src/services/BackendService.ts` encapsulates requests to the backend.
- `src/services/BackendServiceMock.ts` provides a local mock implementation.
- `Dockerfile` builds and packages the production frontend.
- `nginx.conf` configures static serving and the SPA fallback.
- `vite.config.ts` configures Vite and its React plugin.
- `tsconfig*.json` contains the TypeScript compiler configuration.
