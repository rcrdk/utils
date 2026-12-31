# utils

React hooks, TypeScript helpers and Next.js wrappers that I reuse between projects. It is not an npm package: copy the file you need, with its tests.

![React 19](https://img.shields.io/badge/React%2019-05122A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-05122A?style=flat&logo=typescript&logoColor=3178C6)
![Next.js 16](https://img.shields.io/badge/Next.js%2016-05122A?style=flat&logo=nextdotjs&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack%20Query-05122A?style=flat&logo=reactquery&logoColor=FF4154)
![Zod](https://img.shields.io/badge/Zod-05122A?style=flat&logo=zod&logoColor=3E67B1)
![Auth.js](https://img.shields.io/badge/Auth.js-05122A?style=flat)
![Sentry](https://img.shields.io/badge/Sentry-05122A?style=flat&logo=sentry&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-05122A?style=flat&logo=vitest&logoColor=6E9F18)

## 👀 A quick look

**A server action that checks the session and the input:**

```ts
const taskSchema = z.object({ title: z.string().min(1) })

const saveTask = validatedActionWithUser(taskSchema, async (data, user) => {
  return { title: data.title, userId: user.id }
})

const result = await saveTask({ title: 'Follow up' })

if (result.success) showTask(result.data)
else if (result.error === 'VALIDATION') showFieldErrors(result.fieldErrors)
```

**Browser storage that validates what it reads:**

```tsx
const { getLocalValue, saveLocalValue } = useLocalStorage({
  localStorageKey: 'user-preferences',
  schema: z.object({ theme: z.enum(['light', 'dark']) }),
})

saveLocalValue({ theme: 'dark' })
const preferences = getLocalValue() // typed, and ignored when invalid
```

**Small helpers that handle accents:**

```ts
generateSlug('São Paulo & Região') // 'sao-paulo-regiao'
isQueryIncluded('sao', 'São Paulo') // true
```

## 📦 What is inside

| Folder                                   | What it has                                                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [Hooks](./src/hooks/README.md)           | 12 hooks: debounce, clipboard, validated storage, observers, geolocation, IndexedDB, audio recording and more |
| [Utils](./src/utils/README.md)           | `groupBy`, `generateSlug`, `isQueryIncluded`, `cn`, `composeProviders` and the server action wrappers         |
| [Lib](./src/lib/README.md)               | Setup for Auth.js, Sentry, TanStack Query and IndexedDB                                                       |
| [Components](./src/components/README.md) | Examples: an audio recorder and a polymorphic component with an `as` prop                                     |

Each guide has the full list and usage examples.

## 📋 How to use it

1. Copy the file, and its spec from `__tests__/`.
2. Check its imports. `useDebounce`, `groupBy` and `generateSlug` need nothing else from this repository. Others use `reportError`, which you can copy too or replace with your own.
3. Adjust the `@/` alias if your project uses another one.

## 🧠 Technical decisions

- **Copy, not install.** Each project owns its copy and can change it, with no package version to follow.
- **Session before input.** The action wrappers check who is calling before they validate the data. Errors come back as typed results, and `redirect` and `notFound` still work.
- **Stored data is not trusted.** The storage hooks validate with Zod, so old or corrupt values do not reach the app.
- **The query cache survives a reload.** TanStack Query data is kept in IndexedDB. The page renders at once, and queries wait for the cache to be restored. Signing out clears it.

## 🧪 Tests

242 tests in 33 files, with Vitest and Testing Library. CI runs formatting, lint, types, tests and the build.

## ⚙️ Run it locally

The Next.js app is only a place to develop and try the code.

```bash
git clone https://github.com/rcrdk/utils.git
cd utils
pnpm install
pnpm dev
```

No keys are needed for development. A production build needs the Auth.js variables in [.env.example](./.env.example), or `SKIP_ENV_VALIDATION=true`.

| Command          | What it does       |
| ---------------- | ------------------ |
| `pnpm test:run`  | Run the tests once |
| `pnpm typecheck` | Type check         |
| `pnpm lint`      | ESLint             |
| `pnpm build`     | Production build   |

More: [developer tools](./README-DX.md) · [Claude Code setup](./README-AGENTS.md)

## 📄 License

[MIT](LICENSE). The agent-kit files in `.claude/` keep the licenses listed in [their credits](.claude/skills/rcrdk-licenses.md).
