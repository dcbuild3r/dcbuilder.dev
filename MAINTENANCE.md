# Maintaining dcbuilder.dev

## Activate once

GitHub runs the schedule and reads Dependabot configuration from the default branch (`master`). Confirm the production branch still tracks that revision before release.

1. In GitHub Settings, enable Actions, the dependency graph, Dependabot alerts and security updates where available. Subscribe to failed workflow runs and security alerts. Check the first Dependabot run under Insights → Dependency graph.
2. Run CI manually once. After a successful run, use a branch ruleset to require Quality & Build, Migration Integrity, Dependency Audit and Browser Tests before merging. Review the preview before promoting a release.
3. Enable secret scanning and push protection where available. Limit production secrets to production. Keep build logs and test artifacts free of credentials.

## Daily and weekly

The Site maintenance workflow checks the live homepage and RSS daily at 06:19 UTC. See [site operations](docs/site-maintenance.md) for monitoring and recovery.

CI runs a frozen install and `bun run audit` daily at 05:37 UTC and as part of pull request checks. A registry error also fails the job. Inspect the error and retry outages. For a high or critical advisory, identify the affected dependency chain and prioritize a tested fix.

On Mondays, Dependabot checks Bun and GitHub Actions. Review patch and minor groups first. Check major updates separately against release notes. CI reads the Bun version from package.json. Review changes to install scripts, trusted dependencies and action permissions. Keep actions pinned to full commit hashes.

Run locally with Bun 1.4.5 from the repository root.

```sh
bun install --frozen-lockfile
bun run audit
bun audit
bun outdated
bun audit fix --dry-run
```

The full `bun audit` includes low and moderate advisories and can exit nonzero even when CI passes. For each unresolved package, use `bun why PACKAGE` to identify the parent, assess whether the affected code runs here and track the parent release. At the December 2026 review, the six remaining advisories came through css-what, esbuild, KaTeX and postcss-selector-parser. Check Cheerio, Drizzle Kit, Mermaid and Tailwind Typography updates respectively.

Apply compatible fixes in a branch with `bun audit fix` after reviewing the dry run. Review `git diff -- package.json bun.lock`, repeat the frozen install and audit, then run the checks below. Keep the lockfile with the manifest. Avoid unattended major upgrades.

```sh
bun run typecheck
bun run lint
bun run test:unit
bun run build
# Browser setup migrates and seeds a disposable local PostgreSQL database.
# Set DATABASE_URL and DATABASE_URL_DEV to that database first.
TEST_MODE=true bun run test:e2e tests/home.spec.ts
```

## After each release

Check the homepage, blog, portfolio and RSS on the preview and live site. Verify the homepage stays private and uncached. On a local database timeout, the introduction and links should arrive before the data fallbacks. Verify a healthy database still populates the cards. Watch Vercel 5xx rates, database timeouts and p75 LCP against the previous week.

```sh
curl -fsSL -D - -o /dev/null https://dcbuilder.dev/
```

Inspect the final response for CSP frame, base and object restrictions, nosniff, framing, referrer and permissions headers. These directives leave script loading unchanged. Test a stricter script policy in report-only mode before enforcing it.

If release checks fail, promote the last verified Vercel deployment, repeat the checks, and revert the responsible change in Git. Confirm database schema compatibility before rolling back application code. A Vercel rollback cannot undo a migration. Practice restoring a backup to an isolated database quarterly. Review access, stale tokens and alert delivery quarterly.
