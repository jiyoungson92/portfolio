@AGENTS.md

# Project rules

- Code is the single source of truth. Figma will be a copy built from code.
- Never hard-code colors, spacing or fonts. Use token variables (see docs/tokens.md).
  리셋 값은 예외 (allowed reset values):
  - `0`
  - `none`
  - `inherit`
  - `100%`
  - `auto`
- Work on branches, never directly on main.
- After every task, add anything you guessed, invented or couldn't do to gaps.md as a table (what / why / question for me).
- 토큰은 tokens/의 JSON만 수정하고 npm run tokens로 빌드. 생성된 tokens.css는 직접 수정 금지. 디자인 값은 docs/tokens.md 참고.
- UI 작업 전에는 Storybook MCP로 기존 컴포넌트를 먼저 확인할 것. (`npm run storybook` 실행 후 `storybook` MCP 서버, docs/components.md 참고)
- 보류된 결정은 docs/decisions.md 참고. 검토 시점이 된 결정이 있으면 작업을 시작하기 전에 나에게 먼저 물어볼 것.
