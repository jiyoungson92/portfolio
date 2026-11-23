---
name: sync-check
description: Run the deterministic checks (npm run check) — code ↔ Figma contract, hard-coded values, token contrast — and summarize the results, including suggested Figma fixes for any contract drift. Never changes Figma without asking.
argument-hint: "[--only=contract,hardcoded,contrast]"
disable-model-invocation: true
---

# Sync check

Request: $ARGUMENTS

The scripts decide pass or fail. Report their verdicts as they are; don't re-judge, soften or reinterpret them. Rules for what the checks do: `docs/checks.md`.

## 1. Run

```bash
npm run check
```

It builds Storybook (for the components manifest), runs the tests for the checks, then the three checks. Exit code 0 = all pass. To run one check after a build: `node scripts/checks/index.mjs --only=contract` (or `hardcoded`, `contrast`).

If `manifests/figma-manifest.json` is missing or older than the last Figma change, say so: the contract result is only as fresh as that file.

## 2. Summarize

Use the review summary format from `CLAUDE.md`. Under results, give per check:
- **Contract:** counts of match / mismatch / missing / extra / known, plus every failing row (area, subject, code, Figma).
- **Hard-coded values:** each finding as `file:line value`.
- **Contrast:** every `fail` row (pair, ratio, minimum). Mention the exempt count.

## 3. If the contract fails

- Show the script's **suggested Figma fixes** as numbered items. Code is the source of truth, so fixes go to Figma, never to code, unless the owner says the code is wrong.
- **Ask the owner before changing anything in Figma through MCP.** List which fixes you would apply and how many MCP calls that would take.
- The owner's Figma is on the **Starter plan** (about 20 MCP calls per month; see `docs/figma.md` → "Call budget"). Batch fixes: prefer regenerating with `node scripts/figma-sync/build-sync.mjs` (`--replace` for components) and applying the variables or components script in one `use_figma` call each. Run `whoami` first to confirm the personal account. Count calls and report them.
- **After any Figma change, the owner must re-export the manifest** with the Figma plugin (Plugins → Development → Portfolio DS Export → Download) into `manifests/figma-manifest.json`. Then run `npm run check` again. Until then the contract result still describes the old Figma state.

## 4. If the hard-coded or contrast check fails

Those are code problems. Point to the file and line, or the failing token pair, and the rule (`docs/tokens.md`, `checks/contrast-pairs.json`). Fix only if asked.

## 5. A difference that should be accepted

Never add an entry to `checks/known-differences.json` on your own. Propose it with a reason and wait for the owner's decision.
