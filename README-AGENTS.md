# Claude Code setup

Everything Claude Code needs is committed in `.claude/`. There is nothing to run after cloning.

Shared rules and skills come from [agent-kit](https://github.com/rcrdk/agent-kit). The hook needs Node.js 22 or later, and Claude Code must start at the repo root.

## Key files

| File                                           | Purpose                                                |
| ---------------------------------------------- | ------------------------------------------------------ |
| [CLAUDE.md](./CLAUDE.md)                       | Main guide: conventions, structure, Next.js docs index |
| [.claude/rules/rcrdk/](./.claude/rules/rcrdk/) | Shared coding rules                                    |
| `.claude/skills/rcrdk-*`                       | Shared skills; type `/rcrdk-` to see them              |
| `.claude/hooks/`                               | Blocks plain `gh`; asks before risky Git commands      |
| [README-DX.md](./README-DX.md)                 | Linting, formatting, Husky hooks, and editor setup     |

Files whose path contains `rcrdk` belong to the kit. Put project rules in `.claude/rules/<name>.md` and project skills in `.claude/skills/<name>/SKILL.md`.

## Updating the kit

Run `/rcrdk-update-agent-kit`, or from the repo root:

```bash
node ../agent-kit/scripts/install.mjs . --dry-run
```

```bash
node ../agent-kit/scripts/install.mjs .
```

Local edits are kept, and conflicts are listed.

## Next.js documentation

Claude should read `node_modules/next/dist/docs/` before making Next.js changes. If the docs are missing, run `pnpm install`. Do not run `npx @next/codemod agents-md` or create a `.next-docs/` folder.
