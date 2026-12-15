# Repository instructions

## What this repository is

Applied AI Lab is a project to deliberately acquire, apply, and demonstrate
skills that matter for Applied AI Engineering. Its guiding idea is an agent
whose internal functions and workflow are transparent, so users can understand
how it investigates a question, not only see its final answer.

This repository contains the React and TypeScript frontend for Applied AI Lab.
It provides the interface for submitting technical questions and viewing agent
investigation results. Vite builds the app into static files served by Nginx.

## Architecture

- `src/main.tsx` creates the React root and renders the app inside `StrictMode`.
- `src/App.tsx` owns the top-level application state and selects the mock or
  real backend client from Vite environment variables.
- `src/components/` contains the access, chat, usage, and workflow UI.
- `src/services/BackendService.ts` defines the typed `BackendClient` contract,
  API models, and real HTTP client. It validates untrusted API responses at
  runtime before treating them as typed data.
- `src/services/BackendServiceMock.ts` implements the same contract for local
  development without a running backend.
- `tsconfig*.json` configures TypeScript; `.oxlintrc.json` enables React Hooks
  checks. `vite.config.ts` configures Vite and its React plugin.
- `Dockerfile` builds the frontend image, and `nginx.conf` serves the static
  app with SPA routing.

See `README.md` for Windows setup, environment variables, and deployment
details. Values prefixed with `VITE_` are exposed to the browser bundle; never
put credentials or other secrets in them or in source code.

## TypeScript

- Favor strong, precise types. Add explicit types to exported APIs, component
  props, service boundaries, and non-obvious data.
- Avoid `any` and unjustified type assertions. For untrusted values (especially
  JSON and browser/platform inputs), start with `unknown` and narrow or validate
  before use.
- Prefer literal and discriminated-union types when they represent real
  variants. Keep API types aligned with the backend contract and validate
  external data at runtime; TypeScript types alone do not validate JSON.
- Preserve and strengthen compiler checks where practical. When a stricter
  compiler option reveals wider existing work, explain the impact and address
  it incrementally rather than hiding errors with casts or broad types.
- Use `import type` for type-only imports, consistent with the current
  `verbatimModuleSyntax` configuration.

## React and frontend development

- Use function components and Hooks. Follow the Rules of Hooks and keep Hooks
  unconditional at the top level of components or custom Hooks.
- Keep state at the nearest common owner that needs it; pass data down through
  props and report user actions upward through callbacks. Derive values during
  render instead of duplicating them in state.
- Use Effects to synchronize with external systems, not as a default mechanism
  for derived state or ordinary event handling. Clean up subscriptions,
  timers, and asynchronous work when needed.
- Give components focused responsibilities and keep backend/network concerns
  behind the service contract. Prefer the existing typed `BackendClient`
  injection pattern over importing a hidden global service instance.
- Use stable keys for rendered lists, semantic HTML, accessible labels, and
  keyboard-operable controls. Add ARIA only when native HTML semantics are not
  sufficient.
- Avoid adding dependencies or abstractions when existing React and browser
  APIs are enough.

## Collaboration and implementation

The user is an experienced software developer expanding into AI Engineering
and modern frontend development. Work as a pair programmer: briefly explain
important unfamiliar TypeScript, React, or frontend concepts when they become
relevant, why they fit this codebase, and meaningful alternatives or trade-offs.
Connect explanations to the implementation; do not explain basic software
engineering concepts or every line of straightforward code.

Before changing behavior, inspect the related implementation and follow its
patterns. Keep changes focused, preserve existing behavior, and surface
unexpected errors instead of silently swallowing them. Explain the purpose of
the smallest relevant validation command and use the existing project scripts:

- `npm run lint` checks the source with Oxlint.
- `npm run build` runs the TypeScript project checks and creates the production
  build.
