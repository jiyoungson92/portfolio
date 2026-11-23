# Decisions

## 보류된 결정 (Deferred decisions)

| Decision | Review when | Until then |
| --- | --- | --- |
| **Tailwind 도입** (adopting Tailwind) | After the first loop (Step 2–7) is done | Keep tokens as CSS variables so they can be connected to Tailwind later. |
| **최종 스타일** (final style) | After the first loop (Step 2–7) is done | All primitive values are temporary. Replace them with the final style values then. |
| **Dark 전환 방식** (how dark mode is switched) | dark 값을 디자인할 때 결정 (when dark values are designed). 후보: OS 설정 기본 + 토글로 덮어쓰기 (candidate: follow the OS setting by default, with a toggle to override) | Dark is applied only with `[data-theme="dark"]`. Dark values are a copy of light. Figma는 무료 플랜이라 light만. dark 값 디자인할 때 플랜과 함께 다시 결정 (Figma stays light-only on the free plan; decide again together with the plan when dark values are designed). |
| **카드 전체 링크** (whole card as a link) | When a real page needs clickable cards (e.g. project list, Step 5+) | `Card` is a static container. Put a normal link (e.g. on the heading) inside it. Needs a decision on the accessible pattern (link on the heading with a stretched hit area, focus style, nested links). 카드가 링크가 되면 카드 테두리의 장식 취급(`border.subtle`, 1.23:1)도 다시 검토 (re-check whether the card border can stay decorative). |
| **레이아웃 토큰** (layout tokens: content width, columns, breakpoints) | Step 8에서 실제 페이지를 만들 때 정하기 (decide in Step 8 when building the real pages) | Page CSS uses spacing tokens. The Storybook token docs use `calc(var(--space-24) * n)` for column widths. |
| **토큰 조합 명도 대비 계산 스크립트** (script that checks contrast of token pairs) | Step 7 결정론적 검사 후보 (candidate for the Step 7 deterministic checks) | Contrast is calculated by hand per step and recorded in `gaps.md`. The a11y addon checks stories only, not docs pages like Foundations/Tokens. The rules to check are the token meaning rules in `docs/accessibility.md`. |

## 해결된 결정 (Resolved decisions)

| Decision | Outcome | Status |
| --- | --- | --- |
| **/dev 확인 페이지** (temporary /dev page) | Step 4에서 Storybook으로 대체 후 삭제 (replaced by Storybook in Step 4, then deleted) | 해결됨 (Step 4: `src/app/dev/` removed) |
| **Storybook docgen: `react-docgen`** (instead of `react-docgen-typescript`) | Keep the default `react-docgen` (`.storybook/main.ts`). Reason: with `react-docgen-typescript` the components manifest ignored the `@import` JSDoc tag, so agents saw `import { Button } from 'portfolio'` (the package name), and it dropped props that also exist on native HTML elements (Button `type`, `disabled`). With `react-docgen` the manifest shows `@/components/Button` and all props with literal types. Revisit if props come out wrong for more complex types. | 해결됨 (Step 4) |
| **Storybook telemetry** | Off (`core.disableTelemetry: true`) | 해결됨 (Step 4) |
| **esbuild install script** | Not approved; left as is. Storybook and Vite work because the platform binary comes as a separate package. | 해결됨 (Step 4) |
| **`add-component` skill: manual only** | Runs only when typed as `/add-component`. Set with `disable-model-invocation: true` in `.claude/skills/add-component/SKILL.md`. Per the Claude Code docs (code.claude.com/docs/en/skills), this stops Claude from loading the skill automatically, and its description is no longer in Claude's context. | 해결됨 (Step 5) |
| **Branch prefixes and commit format** | Confirmed as written in `docs/branching.md` | 해결됨 (Step 5) |
| **Reduced motion** | Principle only: under `prefers-reduced-motion: reduce`, turn off non-essential motion (`docs/accessibility.md`). Concrete motion values are still not decided. | 해결됨 (Step 5, principle) |
