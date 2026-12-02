# Decisions

## 보류된 결정 (Deferred decisions)

| Decision | Review when | Until then |
| --- | --- | --- |
| **Dark 전환 방식** (how dark mode is switched) | dark 값을 디자인할 때 결정 (when dark values are designed). 후보: OS 설정 기본 + 토글로 덮어쓰기 (candidate: follow the OS setting by default, with a toggle to override) | Dark is applied only with `[data-theme="dark"]`. Dark values are a copy of light. Figma는 무료 플랜이라 light만. dark 값 디자인할 때 플랜과 함께 다시 결정 (Figma stays light-only on the free plan; decide again together with the plan when dark values are designed). |
| **카드 전체 링크** (whole card as a link) | When a real page needs clickable cards (e.g. project list, Step 5+) | `Card` is a static container. Put a normal link (e.g. on the heading) inside it. Needs a decision on the accessible pattern (link on the heading with a stretched hit area, focus style, nested links). 카드가 링크가 되면 카드 테두리의 장식 취급(`border.subtle`, 1.23:1)도 다시 검토 (re-check whether the card border can stay decorative). |
| **모바일 메뉴** (mobile navigation) | Step 8.3 | 8.3에서 같은 `Dialog`로 링크 시트를 만든다 (build a links sheet with the same `Dialog`). Until then the header shows only the name below `breakpoint.desktop`. |
| **히어로용 Ask 텍스트 버튼** (hero Ask text button) | Step 8.3, 히어로 구성과 함께 (with the hero composition) | Button `text`는 기본 모양(잉크, 밑줄, 호버 울트라마린)만 있다. 호수 위 버전(surface 글자, 호버 lemon)은 8.3에서 히어로 구성과 함께 만든다. |
| **Playground → 코드 왕복** (Playground → code round trip) | 전체 완료 후 (after the whole build is done) | 로컬 플러그인에 '선택한 프레임 내보내기'를 추가하고, 기존 컴포넌트 수정용 `/update-component` 스킬로 만든다 (add "export selected frame" to the local plugin, and make it an `/update-component` skill for changing existing components). Until then: experiment in Playground, ask for the change in code (`docs/figma.md`). |
| **저장소 공개 여부** (repository visibility) | Step 8에서 케이스 스터디 콘텐츠 저장 방식(CMS)을 정할 때 결정 (decide in Step 8 together with how case-study content is stored) | 콘텐츠를 별도 비공개 저장소나 외부에 두면 이 저장소를 공개로 돌려 머지 강제와 포트폴리오 공개가 가능. 그 전까지 이 저장소에 NDA 콘텐츠를 커밋하지 않는다. (If content lives in a separate private repo or outside, this repo can go public, which enables merge protection and a public portfolio. Until then, no NDA content in this repo.) |

## 해결된 결정 (Resolved decisions)

| Decision | Outcome | Status |
| --- | --- | --- |
| **/dev 확인 페이지** (temporary /dev page) | Step 4에서 Storybook으로 대체 후 삭제 (replaced by Storybook in Step 4, then deleted) | 해결됨 (Step 4: `src/app/dev/` removed) |
| **Storybook docgen: `react-docgen`** (instead of `react-docgen-typescript`) | Keep the default `react-docgen` (`.storybook/main.ts`). Reason: with `react-docgen-typescript` the components manifest ignored the `@import` JSDoc tag, so agents saw `import { Button } from 'portfolio'` (the package name), and it dropped props that also exist on native HTML elements (Button `type`, `disabled`). With `react-docgen` the manifest shows `@/components/Button` and all props with literal types. Revisit if props come out wrong for more complex types. | 해결됨 (Step 4) |
| **Storybook telemetry** | Off (`core.disableTelemetry: true`) | 해결됨 (Step 4) |
| **esbuild install script** | Not approved; left as is. Storybook and Vite work because the platform binary comes as a separate package. | 해결됨 (Step 4) |
| **fsevents install script** | Not approved; left as is (same notice as esbuild when installing Tailwind). Everything builds without it. | 해결됨 (Step 8.1) |
| **`add-component` skill: manual only** | Runs only when typed as `/add-component`. Set with `disable-model-invocation: true` in `.claude/skills/add-component/SKILL.md`. Per the Claude Code docs (code.claude.com/docs/en/skills), this stops Claude from loading the skill automatically, and its description is no longer in Claude's context. | 해결됨 (Step 5) |
| **Branch prefixes and commit format** | Confirmed as written in `docs/branching.md` | 해결됨 (Step 5) |
| **Reduced motion** | Principle only: under `prefers-reduced-motion: reduce`, turn off non-essential motion (`docs/accessibility.md`). Concrete motion values are still not decided. | 해결됨 (Step 5, principle) |
| **토큰 조합 명도 대비 계산 스크립트** (token contrast script) | Built in Step 7: `scripts/checks/contrast.mjs` with rules in `checks/contrast-pairs.json`, run by `npm run check` and CI | 해결됨 (Step 7) |
| **최종 스타일** (final style) | 확정한 스타일 보드를 primitive에 적용: 따뜻한 종이색(paper, surface, muted, ink) + 포인트 4색(ultramarine, vermilion, lemon, viridian), 폰트 Chelsea Market(디스플레이) / Bricolage Grotesque 700(제목) / Inter(본문). Semantic·component 토큰 구조는 그대로 (`docs/tokens.md`). | 해결됨 (feat/style) |
| **Tailwind 클래스 이름** (class names) | 유틸리티 + 전체 토큰 이름 그대로 유지 (`text-color-text-primary`). 별칭·축약 없음. 이유: 이름 체계를 하나로 (`docs/naming.md` → Tailwind classes). | 해결됨 (feat/tailwind) |
| **터치 화면 호버** (hover on touch screens) | Tailwind 기본: 호버 가능한 기기에서만 (`@media (hover: hover)`). 데스크톱 화면은 그대로 (비교 도구: 41/41 동일), 터치에서는 호버 색과 쉐입 흔들림만 빠지고 탭 동작(sun 회전, pebble 색)은 유지. | 해결됨 (feat/tailwind) |
| **`transition-colors`** | 그대로 사용 (예전보다 전환 속성이 많지만 화면 차이 없음) | 해결됨 (feat/tailwind) |
| **토큰 계층 검사** (token tiers in classes) | 컴포넌트와 페이지(`src/components`, `src/app`, 스토리 제외)에서 primitive 클래스·변수 금지, semantic과 component 토큰만 허용. 하드코딩 검사가 확인 (`docs/checks.md`). | 해결됨 (feat/tailwind) |
| **Tailwind 도입** (adopting Tailwind) | 전체를 토큰 전용 Tailwind 4.3.5로 전환. 기본 테마를 끄고(`--*: initial`) 테마는 Style Dictionary 빌드가 토큰에서 생성(`src/styles/tailwind-theme.css`), 클래스 = 유틸리티 + 토큰 이름. 6개 컴포넌트와 Storybook 문서 페이지 전환, CSS Modules 삭제. 하드코딩 검사는 Tailwind 임의 값·숫자 값·변수 축약 기준으로 다시 만듦. Preflight는 넣지 않음 (전환 전 화면 유지). 이유: 웹의 효과와 컴포넌트를 장기적으로 재사용하기 위해 스타일 방식을 하나로 통일. 규칙: `docs/tokens.md` → Tailwind. | 해결됨 (feat/tailwind: Storybook 41개 화면 전환 전후 픽셀 동일) |
| **Preflight (Tailwind 리셋)** | Imported in `src/app/globals.css` (`layer(base)`). Before/after comparison (41 Storybook entries, desktop): every component story identical (Button stays 44/32px: buttons were already `border-box`). Changed: the Button `All States` demo table (cell padding 1px → 0, rows 46 → 44px) and Storybook's own docs chrome on the 7 docs pages (controls use the inherited font, Tokens page `##` headings lose the browser's default bold, `<code>` heights). Left as is (none of it is a component or page design value); owner to confirm in the Step 8.1 review. | 해결됨 (Step 8.1) |
| **레이아웃 토큰** (layout tokens) | `tokens/semantic/layout.json` from `design/prototype-spec.md`: content max width 1240, side padding 40 / 16 (mobile, owner), section gap 72, 12-column grid with hero 7/5, card gap and card min widths, floating offset, panel width. **One breakpoint** (`breakpoint.desktop`, 768px, owner's choice); card grids drop columns by card min width instead of breakpoints (owner). Fluid type for hero and section headings. Temporary values are in `gaps.md`. Rules: `docs/layout.md`. | 해결됨 (Step 8.1) |
