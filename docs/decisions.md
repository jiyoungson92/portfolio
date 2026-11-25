# Decisions

## 보류된 결정 (Deferred decisions)

| Decision | Review when | Until then |
| --- | --- | --- |
| **Dark 전환 방식** (how dark mode is switched) | dark 값을 디자인할 때 결정 (when dark values are designed). 후보: OS 설정 기본 + 토글로 덮어쓰기 (candidate: follow the OS setting by default, with a toggle to override) | Dark is applied only with `[data-theme="dark"]`. Dark values are a copy of light. Figma는 무료 플랜이라 light만. dark 값 디자인할 때 플랜과 함께 다시 결정 (Figma stays light-only on the free plan; decide again together with the plan when dark values are designed). |
| **카드 전체 링크** (whole card as a link) | When a real page needs clickable cards (e.g. project list, Step 5+) | `Card` is a static container. Put a normal link (e.g. on the heading) inside it. Needs a decision on the accessible pattern (link on the heading with a stretched hit area, focus style, nested links). 카드가 링크가 되면 카드 테두리의 장식 취급(`border.subtle`, 1.23:1)도 다시 검토 (re-check whether the card border can stay decorative). |
| **레이아웃 토큰** (layout tokens: content width, columns, breakpoints) | Step 8에서 실제 페이지를 만들 때 정하기 (decide in Step 8 when building the real pages) | Pages use spacing token classes (`gap-space-4`). Multiples like `calc(var(--space-24) * n)` have no Tailwind class, so the Storybook token docs and Pattern stories set them as inline styles with token variables. Layout tokens would give them classes. |
| **저장소 공개 여부** (repository visibility) | Step 8에서 케이스 스터디 콘텐츠 저장 방식(CMS)을 정할 때 결정 (decide in Step 8 together with how case-study content is stored) | 콘텐츠를 별도 비공개 저장소나 외부에 두면 이 저장소를 공개로 돌려 머지 강제와 포트폴리오 공개가 가능. 그 전까지 이 저장소에 NDA 콘텐츠를 커밋하지 않는다. (If content lives in a separate private repo or outside, this repo can go public, which enables merge protection and a public portfolio. Until then, no NDA content in this repo.) |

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
| **토큰 조합 명도 대비 계산 스크립트** (token contrast script) | Built in Step 7: `scripts/checks/contrast.mjs` with rules in `checks/contrast-pairs.json`, run by `npm run check` and CI | 해결됨 (Step 7) |
| **최종 스타일** (final style) | 확정한 스타일 보드를 primitive에 적용: 따뜻한 종이색(paper, surface, muted, ink) + 포인트 4색(ultramarine, vermilion, lemon, viridian), 폰트 Chelsea Market(디스플레이) / Bricolage Grotesque 700(제목) / Inter(본문). Semantic·component 토큰 구조는 그대로 (`docs/tokens.md`). | 해결됨 (feat/style) |
| **Tailwind 도입** (adopting Tailwind) | 전체를 토큰 전용 Tailwind 4.3.5로 전환. 기본 테마를 끄고(`--*: initial`) 테마는 Style Dictionary 빌드가 토큰에서 생성(`src/styles/tailwind-theme.css`), 클래스 = 유틸리티 + 토큰 이름. 6개 컴포넌트와 Storybook 문서 페이지 전환, CSS Modules 삭제. 하드코딩 검사는 Tailwind 임의 값·숫자 값·변수 축약 기준으로 다시 만듦. Preflight는 넣지 않음 (전환 전 화면 유지). 이유: 웹의 효과와 컴포넌트를 장기적으로 재사용하기 위해 스타일 방식을 하나로 통일. 규칙: `docs/tokens.md` → Tailwind. | 해결됨 (feat/tailwind: Storybook 41개 화면 전환 전후 픽셀 동일) |
