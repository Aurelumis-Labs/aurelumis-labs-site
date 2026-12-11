# aurelumis-labs-site

The Aurelumis Labs portfolio, built, checked and deployed as code.

- **Live site:** https://portfolio.aurelumislabs.ca/
- **Stack:** plain HTML, CSS and a little JavaScript. A small dependency-free Node build script. Cloudflare (Workers static assets) is used only as a static host. Builds happen in GitHub Actions.

## How a change reaches production

```mermaid
flowchart LR
  PR[Pull request] --> CI[CI: build, lint, content guard, tests, Lighthouse, links]
  PR --> SEC[Security: gitleaks, CodeQL, dependency review]
  PR --> PRV[Cloudflare preview version]
  PRV --> ZAP[OWASP ZAP baseline scan]
  CI --> M{All checks green + review}
  SEC --> M
  ZAP --> M
  M --> MAIN[Merge to main]
  MAIN --> DEP[Build again, deploy to production]
  DEP --> SMOKE[Smoke test: page and security headers]
```

| Workflow | Trigger | What it does |
|---|---|---|
| `ci.yml` | PR, push to `main` | `npm audit`, build, HTML validation, content guard, tests, Lighthouse thresholds, link check |
| `security.yml` | PR, push, weekly | gitleaks (full history), CodeQL, dependency review |
| `preview.yml` | PR | Cloudflare preview version, then OWASP ZAP baseline against the preview URL |
| `deploy.yml` | push to `main` | Rebuild, test, `wrangler deploy`, smoke test of headers |

## Local development

```bash
npm ci
npm run check          # build + lint + content guard + tests
npx --yes serve dist   # or any static server, to look at the result
```

`src/` is the source. `npm run build` writes `dist/`, inlining the diagrams from `src/diagrams/` and removing duplicate SVG definitions so the page has unique ids.

## Guard rails

- **Content guard** (`scripts/content-guard.mjs`) fails the build on credentials, private IP ranges and GUIDs. Extra terms can be supplied privately through the `CONTENT_GUARD_TERMS` secret (one regular expression per line), so this public repo never lists them.
- **Security headers** (CSP with no inline scripts, HSTS, nosniff and others) are defined in `src/_headers` (shipped to `dist/_headers`, applied by Cloudflare) and asserted by tests and by the post-deploy smoke test.
- **Actions are pinned to commit SHAs**, the default token is read-only, and Dependabot keeps both npm packages and Actions current.

## One-time setup (repository owner)

1. Repository secrets: `CLOUDFLARE_API_TOKEN` (an API token limited to deploying this one Worker; no account-wide or DNS permissions), `CLOUDFLARE_ACCOUNT_ID`, and optionally `CONTENT_GUARD_TERMS`.
2. Repository variable (optional): `SITE_URL`.
   In Cloudflare, attach the custom domain to the Worker and turn off Email Address Obfuscation and Rocket Loader (they inject scripts the CSP blocks).
3. Environment `production` (Settings, Environments), optionally with a required reviewer.
4. Branch protection on `main`: require a pull request, require the CI, Security and Preview checks, block force pushes.
5. Deploys come only from the pipeline. Do not connect the Worker to Git builds in the Cloudflare dashboard.

## Licence

Code is MIT-licensed. Text, photograph and diagrams are © Avinash Padaki, all rights reserved.
