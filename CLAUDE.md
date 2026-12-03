@AGENTS.md

# Portfolio — AI-ready design system 연습 (Next.js 16 + 토큰 + Storybook)

## 핵심 규칙 (항상 지킬 것)

- 코드가 진실이다. Figma는 코드에서 만든 사본이다.
- 스타일은 토큰 전용 Tailwind 클래스로만 쓴다 (`bg-color-background-page`, `px-button-padding-x-md`). 기본 테마는 꺼져 있고, 임의 값(`p-[13px]`, `bg-[#333]`)·하드코딩 금지 (리셋 값 예외와 규칙: `docs/tokens.md` → Tailwind).
- 새 CSS Module 금지. CSS 파일은 `globals.css`와 Tailwind가 표현 못 하는 것(키프레임 등)만.
- 컴포넌트와 페이지에서는 semantic·component 토큰만. primitive 클래스(`bg-color-warm-900`, `gap-space-4`) 금지 (스토리 예외).
- 토큰은 `tokens/*.json`만 수정하고 `npm run tokens`로 빌드. 생성 파일 `src/styles/tokens.css`, `src/styles/tailwind-theme.css` 직접 수정 금지.
- NDA 콘텐츠 커밋 금지 (저장소 공개 여부는 `docs/decisions.md`).
- 명령은 항상 `.nvmrc`의 Node 버전으로 실행: `source ~/.nvm/nvm.sh && nvm use >/dev/null && <명령>` (`docs/architecture.md`).
- 개발 서버는 켠 세션이 정리한다. 켤 때 읽는 설정이 바뀌면 다시 켠다. 자세한 내용은 docs/architecture.md.
- main에서 직접 작업 금지. 브랜치에서 작업하고 커밋. **푸시·PR·머지는 내가 확인한 뒤** (`docs/branching.md`).
- UI 작업 전에는 Storybook MCP로 기존 컴포넌트를 먼저 확인 (`npm run storybook` → `storybook` MCP).
- 정해지지 않은 것은 지어내지 말고 질문. 추측·창작·못 한 것은 `gaps.md`에 표로 (what / why / question).
- 보류된 결정의 검토 시점이 되면 작업 전에 먼저 질문 (`docs/decisions.md`).

## 작업 종류별로 읽을 문서

| 작업 | 읽을 문서 |
| --- | --- |
| 컴포넌트 추가, variant·size·상태 추가 | 직접 만들지 말고 `/add-component <Name> <new \| variant 이름>` 실행을 안내 (사용자만 실행 가능). 절차: `.claude/skills/add-component/SKILL.md` |
| 토큰 추가·이름 짓기 (색, 간격, 타이포 등) | `docs/naming.md`, `docs/tokens.md` (색이면 `docs/accessibility.md`의 대비 규칙도) |
| 스타일 작성 (Tailwind 클래스, 토큰 → 클래스 이름) | `docs/tokens.md` → Tailwind |
| 명도 대비, 포커스, 터치 영역, 키보드 | `docs/accessibility.md` |
| 호버·포커스·비활성 등 상태 | `docs/states.md` |
| 페이지 레이아웃, 그리드, 너비 | `docs/layout.md` |
| 문구, 콘텐츠, 메타데이터 | `docs/content.md` |
| 쉐입·패턴 (장식용 Shape, Pattern) | `docs/shapes.md` |
| 애니메이션, 전환 | `docs/motion.md` |
| 폴더 구조, 스택·버전, npm 스크립트, 검사 | `docs/architecture.md` |
| Next.js 코드 (라우트, 페이지, 설정) | `AGENTS.md` (번들된 Next.js 문서 먼저), `docs/architecture.md` |
| 검사·CI (contract, 하드코딩, 명도 대비, CSS 변수 참조) | `docs/checks.md`. 실행 `npm run check`, 요약은 `/sync-check` (직접 실행 전용) |
| 화면이 그대로인지 확인 (리팩터, 리셋, 스타일 설정) | `docs/checks.md` → Before/after comparison (`npm run compare`) |
| Figma 작업 (코드 → Figma 동기화, export 플러그인) | `docs/figma.md` (Library만 쓰기, Playground 금지, MCP 호출 예산) |
| 브랜치, 커밋, PR | `docs/branching.md` |
| 저장소 공개, 비밀 값 검사, GitHub 설정 | `docs/public-repo.md` |
| 보류·해결된 결정 | `docs/decisions.md` |
| 열린 질문 / 지난 질문 | `gaps.md` / `docs/gaps-archive.md` |

## 리뷰 요약 형식 (작업이 끝나면)

1. **결과**: 설치·변경된 것 (버전 포함), 확인 결과 (빌드, lint, 타입 체크, 기타 검사)
2. **계획과 달라진 점**: 무엇을, 왜
3. **결정이 필요한 것**: `gaps.md`의 열린 항목만, 질문 형태로
4. **내가 직접 확인할 것**: 브라우저에서 볼 주소와 확인 포인트
