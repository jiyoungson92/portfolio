# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Root `README.md` is still the create-next-app default | Step 5 polished the folder READMEs and docs, not the root README. | Rewrite it as a short project intro that points to `CLAUDE.md` and `docs/`? |
| `prefers-reduced-motion` has no policy | Only hover color transitions exist (150ms). `docs/motion.md` marks it as not decided. | Decide now (e.g. turn off transitions when reduced motion is set) or when motion is designed? |
| `docs/branching.md` names `fix/`, `docs/`, `refactor` and the commit format | Written from what we've done so far (`setup/`, `feat/`, `chore:`/`feat:`/`fix:`/`docs:` commits). `fix/` and `docs/` branches haven't been used yet. | OK as the convention? |
| `docs/content.md` says every meaningful image needs alt text | A WCAG baseline, not something you decided explicitly. It lives in `docs/accessibility.md`. | OK to keep as a rule? |
| The `add-component` skill runs automatically when a request matches | Skills load on description match by default; `/add-component` also works. | Keep auto, or make it manual-only (`disable-model-invocation: true`)? |
