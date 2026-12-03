# NDA cases: how to connect the private content (comparison, not decided)

> **Not decided.** Decide together with deployment in Step 9 (`docs/decisions.md` → Deferred decisions).
> Nothing here is implemented. This repository is public: NDA content never goes in it, not even in history.

## What is fixed already

- Public cases live in this repository (`content/cases/`), edited with Keystatic in local mode (`docs/content.md`).
- An NDA case may appear here only as a **listing stub** (`visibility: protected`): title, slug, role, disciplines, timeline year, current, featured order. The content check fails on anything more (`docs/checks.md` → Content). The title must already be public or fine to be public (a human check, `docs/content.md`).
- NDA content lives in a **separate private repository** and sits behind a password on the site (decision 8.2). Hosting: Vercel Hobby.

## The constraint that matters for every option

Whatever brings the private content into the build, **the password check must run on the server for every request** (e.g. in `src/proxy.ts` or a route that reads a cookie), and protected pages must **not** be emitted as static files. A page prerendered at build time is served from the CDN and its HTML and RSC payload can be fetched directly, so a client-side password screen protects nothing. That also means the protected pages are dynamic (not in the static shell), which Cache Components supports (`<Suspense>` + request-time data).

Also: a build log, an error message or a source map can leak content. Keep the private content out of client bundles (server components only) and out of logs.

## Options

| | A. Fetch at build time from the private repository | B. git submodule | C. Private npm package |
| --- | --- | --- | --- |
| How | A prebuild step (or Keystatic's `createGitHubReader`) reads the private repository through the GitHub API with a read-only token, into a git-ignored folder or straight into the reader | `content-private/` in this repository is a submodule pointing at the private repository; Vercel checks it out during the build | The private repository publishes its content as a package to a private registry (GitHub Packages); this repository depends on it |
| Secret | One fine-grained personal access token (or GitHub App token), **read-only, contents only, that one repository**, stored as a Vercel environment variable (Production + Preview), never in the repository | Vercel needs access to the private submodule: Vercel's GitHub integration must be allowed on the private repository, or a deploy key | A registry token (`NPM_TOKEN`) in Vercel and an `.npmrc` that reads it from the environment |
| Traces in this public repository | The fetch script and the **name** of the environment variable. No URL is needed if the repository name also comes from an env variable | **`.gitmodules` shows the private repository's URL and name, and every commit records the submodule's commit SHA.** Contents stay private, but the name and update history are public | `package.json` and `package-lock.json` show the package name, version and registry |
| Local development | Run the fetch once with your own token in `.env.local` (git-ignored), or work without NDA cases | `git submodule update --init` (your own access); clones by others simply lack the folder | `npm install` needs the token locally; fails for anyone else unless the dependency is optional |
| Updating NDA content | Edit the private repository; the next deploy picks it up (a deploy hook from the private repository can trigger it) | Edit the private repository, then **commit the new submodule SHA here** (a public commit for every content change) | Publish a new version, bump it here (also a public commit) |
| Fits Keystatic | Yes: the same schema can read the private repository (`createGitHubReader`), or the private repository can run Keystatic itself | Yes, as a second local path | Awkward: content as a package isn't editable in Keystatic |
| Risk if misconfigured | Token with too much scope; content fetched into a folder that isn't git-ignored and then committed | Accidentally committing private files into the public tree instead of the submodule; CI (GitHub Actions on this public repository) can't check out the submodule without extra secrets | Package accidentally published publicly |
| Cost | 0 | 0 | 0 (GitHub Packages free for private within limits) |

## CI in this public repository

Pull requests here run CI (`docs/checks.md`). CI should **not** get the private content: the checks don't need it, and secrets in a public repository's workflows are exposed to anyone who can change the workflow on a branch. So the build must work without the private content (NDA stubs only), and only the Vercel production build fetches it.

## Recommendation for the Step 9 discussion (not a decision)

**A (fetch at build time)** leaves the fewest traces (no URL, no SHA history), keeps the secret in one place (Vercel), and keeps Keystatic. Pair it with: a git-ignored target folder, a check that fails if that folder is ever tracked, a read-only fine-grained token scoped to the one repository, and server-side password gating with dynamic protected pages.
