# Maintaining dcbuilder.dev

## What runs automatically

| When | Check | What to do |
| --- | --- | --- |
| Pull requests and pushes to master | CI checks the frozen lockfile, types, lint, unit tests, production build, migrations, browser tests and high or critical advisories. | Require green checks before merging. Review the diff for unexpected packages, install scripts and permissions. |
| Daily at 06:19 UTC or manually | Site maintenance audits the lockfile without installing packages. A separate job fetches the homepage and RSS, checks their content and retries failures twice. | Open the failing job log. A scan error needs investigation even when no advisory appears. |
| Mondays | Dependabot proposes Bun and GitHub Actions updates. | Review security updates first. Keep related React, Next and Tailwind updates together. Test major changes separately. |

Schedules start when these files reach the default branch and Actions is enabled. GitHub may delay scheduled runs. Nothing here automatically approves or merges updates.

## One-time owner checks

1. In GitHub, verify Actions, dependency graph, Dependabot alerts and security updates. Enable secret scanning and push protection where available. Confirm your notification settings for failed workflows and security alerts. Run **Site maintenance** manually and check both jobs.
2. Require CI checks on master. Check that the production deployment follows reviewed commits and that preview deployments use isolated credentials and databases.
3. For faster outage alerts, use an independent monitor every five minutes for the homepage and feed, with an alert after two consecutive failures. The daily smoke test can miss brief outages and partial data failures.
4. Verify automated Postgres backups, retention, recovery window and who can restore them. Include R2 media in your recovery plan. Restore into an isolated environment quarterly, with newsletter sends and other external writes disabled. Record the last recoverable timestamp and time to recover.

## Reviewing an update

Use the Bun version in package.json. Run commands against a disposable local database following [database environments](database-environments.md). Browser tests seed and clean up records.

```sh
bun install --frozen-lockfile
bun run audit
bun audit --prod
bun outdated
```

The CI gate fails on high or critical findings. Plain `bun audit` shows all severities and can exit nonzero for lower ones. Audit counts can include the same advisory across multiple package versions. Use `bun why <package>` to identify the parent and check whether affected code actually runs on the site, in the MCP server or only during development.

For high or critical findings, triage the same day. Review the advisory, affected versions, exposure and fix. Preview changes with `bun audit fix --dry-run`. Prefer targeted compatible updates. Inspect both package.json and bun.lock. Avoid forcing transitive major versions. If a parent blocks a fix, document the affected path, mitigation, owner and review date. Recheck remaining lower severities weekly.

```sh
bun install --frozen-lockfile
bun run audit
bun run typecheck
bun run lint
bun run test:unit
bun run build
TEST_MODE=true bun run test:e2e tests/home.spec.ts
```

Run the full browser suite for framework upgrades. Check homepage navigation, light and dark themes, RSS, blog content, and any affected admin or MCP workflows on a preview. On a Bun upgrade, change packageManager and review bun-types compatibility. CI reads packageManager directly.

## Reliability and release checks

The introduction and navigation render independently of the four homepage queries. The writing query reads at most three published posts, using the blog cache tag. Keep fallbacks outside the data cache. Preserve private, no-store responses when data is missing. To test a slow data source, use **only a disposable database**, an empty Next data cache and a production build. Delay one query and confirm that the introduction and other sections arrive first.

After release, record the deployment revision. Compare homepage p75 LCP, INP and CLS by device to the previous week, if real-user data is available. Aim for LCP at most 2.5 seconds, INP at most 200 ms and CLS at most 0.1. Check error rates and logs for `Page data source unavailable`. Confirm that homepage and RSS bodies contain expected content. A 200 response alone can conceal a fallback.

If a deployment regresses, restore the previous known-good Vercel deployment and repeat these checks. Review security exposure before reverting a dependency fix. This change has no database migration. Future schema changes need a separate recovery plan.

The current Content Security Policy restricts base URLs, embedded objects and framing. Before adding script restrictions, use report-only mode on a preview and test Next hydration, analytics, MDX and admin flows. Review workflow permissions, production access, unused secrets and backup restore results quarterly.
