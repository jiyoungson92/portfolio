# Jiyoung Son — portfolio

My personal portfolio site, built with an AI-ready design system: design tokens in code, a small component library, and Storybook that both people and AI agents can read.

## How it was made

- **Code is the source of truth.** Colors, spacing, type and motion are design tokens in `tokens/*.json`. Style Dictionary turns them into CSS variables and a token-only Tailwind theme, so components can only use token classes (no hard-coded values).
- **Components are documented in Storybook**, and the Storybook MCP server lets AI agents read the same docs before they build UI.
- **Figma is a copy built from code**, synced through the Figma MCP server and checked against the code by a contract script.
- **Scripts decide pass or fail**: contract (code ↔ Figma), hard-coded values, token contrast (WCAG), CSS variable references, and a secret scan, on every pull request.
- **Built with Claude Code** as a pair: rules for agents live in [CLAUDE.md](CLAUDE.md) and [docs/](docs/); open questions in [gaps.md](gaps.md).

Stack: Next.js 16, React, Tailwind CSS 4 (token-only theme), Style Dictionary, Storybook. Details: [docs/architecture.md](docs/architecture.md).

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

## Copyright

© Jiyoung Son. All rights reserved.

The repository is public so you can read the code for reference. There is no open-source license: the code, design (shapes, patterns, tokens), writing and images may not be copied, reused or redistributed. Code and design aren't separable here (the shapes and token values live in the code), so nothing is licensed separately.
