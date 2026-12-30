# Project: utils

Commands, folders, and coding conventions are in `CLAUDE.md`. This file has the context behind them.

## Purpose

Public personal collection of helpers, hooks, and setup files, meant to be copied into other projects. The Next.js app exists only to develop and try them.

## Stack

- **Sign-in**: Auth.js 5 (beta) with Google
- **Errors**: Sentry
- **Data**: TanStack Query, with its cache saved in IndexedDB
- **Validation**: Zod 4
- **GitHub account**: `rcrdk`

## Architecture

- Each file in `src/utils/` and `src/hooks/` should work when copied alone, with few imports from the rest of the project.
- `src/lib/` wraps outside services: Auth.js, Sentry, and TanStack Query.
- `src/utils/action/` wraps server actions that need validation and a signed-in user.
- `src/components/examples/` shows patterns. It is not a component library.

## Conventions

- A new or changed export needs its tests and its row in the folder's `README.md`, in the same commit.
- `foo` files, such as `use-foo.ts` and `api/foo`, are examples. Do not treat them as features.
- Environment variables are declared in `src/lib/env.ts`. Update `.env.example` in the same change.
- Hooks: lint and format on commit, typecheck and tests on push.

## Quality mode

**Lean** (inferred): a personal collection with no production users.

## Security review

Default. Always run it when `src/lib/auth/` or `src/utils/action/` changes, because other projects copy them.

## Local services

- **Services**: only the web app. Google sign-in and Sentry are remote
- **Ports**: 3000
- **Start**: `pnpm dev`
- **Check**: http://localhost:3000

## Verification

- **Staging**: unknown
- **Logs and metrics**: unknown
- **Claude must not access**: `.env` files, Google and Sentry keys
