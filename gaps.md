# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| The reduced-motion principle isn't applied in code yet | Button fades its colors on hover (150ms, `button.transition.*`). No CSS checks `prefers-reduced-motion` yet. You decided the principle only, not which motion is essential. | Should hover color transitions count as non-essential and be turned off under reduced motion now, or wait until motion is designed? |
