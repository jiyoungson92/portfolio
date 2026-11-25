# Consistent snapshot (test fixture)

A frozen, matching set of code and Figma data from the end of Step 7: `tokens/` (from `main`), the
Storybook components manifest (Button, Heading, Text, Card) and the Figma manifest. The contract tests
mutate copies of this snapshot, so they test the checker itself, not whether the live project is in
sync. Live drift is what `node scripts/checks/index.mjs` reports.
