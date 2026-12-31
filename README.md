# rcrdk/utils

Personal utilities collection with a [Next.js 16](https://nextjs.org) app shell for local development and demos. Reusable code lives under `src/`; routing and route-local UI stay in `src/app/`.

## Tech stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict)
- **Styling**: Tailwind CSS v4
- **Package manager**: pnpm

## Getting started

```bash
pnpm install
pnpm dev
```

A production build needs `AUTH_SECRET`, `AUTH_GOOGLE_ID`, and `AUTH_GOOGLE_SECRET`. See [.env.example](./.env.example). Set `SKIP_ENV_VALIDATION=true` to build without them.

Open [http://localhost:3000](http://localhost:3000). For Claude Code, see [README-AGENTS.md](./README-AGENTS.md).

## Scripts

| Command          | Description                     |
| ---------------- | ------------------------------- |
| `pnpm dev`       | Start the Next.js dev server    |
| `pnpm build`     | Production build                |
| `pnpm typecheck` | Run TypeScript (`tsc --noEmit`) |
| `pnpm lint`      | Lint `src/**/*.{ts,tsx}`        |
| `pnpm lint:fix`  | Lint with auto-fix              |
| `pnpm test`      | Run Vitest in watch mode        |
| `pnpm test:run`  | Run Vitest once (CI)            |

See [README-DX.md](./README-DX.md) for the full tooling reference (Prettier, Husky, commitlint, editor setup).

## Project structure

```
src/
├── app/          # Next.js App Router — pages, layout, route-local UI
├── components/   # Shared React components
├── config/       # App configuration (auth routes, IndexedDB)
├── hooks/        # Shared React hooks
├── lib/          # Third-party wrappers (auth, Sentry, TanStack Query, IndexedDB)
├── types/        # Shared TypeScript types
├── utils/        # Pure utility functions
└── styles/       # Global CSS and design tokens
```

## Documentation

| Guide                                    | Description                                                                                         |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [Utils](./src/utils/README.md)           | Pure helpers by domain — `groupBy`, `generateSlug`, `cn`, authenticated server action wrappers      |
| [Components](./src/components/README.md) | Shared React components — conventions, index, and usage (e.g. polymorphic `Text` with an `as` prop) |
| [Hooks](./src/hooks/README.md)           | Shared React hooks — debounce, storage, observers, geolocation, IndexedDB, and more                 |
| [Lib](./src/lib/README.md)               | Third-party integrations — Auth.js, Sentry, TanStack Query, and IndexedDB wrappers                  |
| [Auth](./src/lib/auth/README.md)         | Google OAuth setup, session helpers, and protected action integration                               |
| [Sentry](./src/lib/sentry/README.md)     | Error reporting and Sentry SDK configuration                                                        |
| [Config](./src/config/README.md)         | Shared constants — auth route paths and IndexedDB store config                                      |
| [DX](./README-DX.md)                     | Developer experience — ESLint, Prettier, Husky, lint-staged, commitlint, TypeScript, editor setup   |
| [Agents setup](./README-AGENTS.md)       | Claude Code setup — rules, skills, and updates                                                      |
| [Agent guide](./CLAUDE.md)               | Agent guide — project conventions, commands, and Next.js docs index                                 |

## Conventions

- **File names**: kebab-case
- **Exports**: named only — no default exports
- **Imports**: `@/` alias for paths under `src/`
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) (`type(scope): subject`)

Coding rules and skills are committed under [.claude/](./.claude/) and come from [agent-kit](https://github.com/rcrdk/agent-kit).

---

## 📄 License

[MIT](LICENSE). The agent-kit files in `.claude/` keep the licenses listed in [their credits](.claude/skills/rcrdk-licenses.md).
