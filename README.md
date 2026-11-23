# Jiyoung Son — portfolio

My personal portfolio, built as practice for an AI-ready design system: design tokens in code, a small component library, and Storybook that both people and AI agents can read.

## Run it

Requires Node from `.nvmrc` (use [nvm](https://github.com/nvm-sh/nvm)).

```bash
nvm use
npm install
npm run dev          # site at http://localhost:3000
npm run storybook    # components and tokens at http://localhost:6006
```

All scripts are listed in [docs/architecture.md](docs/architecture.md).

## Where things are

- [CLAUDE.md](CLAUDE.md): entry point for AI agents, with core rules and which doc to read for each kind of task
- [docs/](docs/): project rules and decisions, one topic per file
- [gaps.md](gaps.md): open questions
