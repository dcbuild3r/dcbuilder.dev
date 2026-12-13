# Site operations

[Maintenance](../MAINTENANCE.md) covers dependency updates and the daily CI audit.

The Site maintenance workflow checks the homepage and RSS at 06:19 UTC and on manual runs. It checks response content and retries failures twice. Check the failed job log to identify which URL needs attention.

## One-time owner checks

1. In GitHub, verify Actions, dependency graph, Dependabot alerts and security updates. Enable secret scanning and push protection where available. Confirm your notification settings for failed workflows and security alerts. Run **Site maintenance** manually and verify the homepage and RSS checks.
2. Require CI checks on master. Check that the production deployment follows reviewed commits and that preview deployments use isolated credentials and databases.
3. For faster outage alerts, use an independent monitor every five minutes for the homepage and feed, with an alert after two consecutive failures. The daily smoke test can miss brief outages and partial data failures.
4. Verify automated Postgres backups, retention, recovery window and who can restore them. Include R2 media in your recovery plan. Restore into an isolated environment quarterly, with newsletter sends and other external writes disabled. Record the last recoverable timestamp and time to recover.

## Reliability and release checks

The introduction and navigation render independently of the four homepage queries. The writing query reads at most three published posts, using the blog cache tag. Keep fallbacks outside the data cache. Preserve private, no-store responses when data is missing. To test a slow data source, use **only a disposable database**, an empty Next data cache and a production build. Delay one query and confirm that the introduction and other sections arrive first.

After release, record the deployment revision. Compare homepage p75 LCP, INP and CLS by device to the previous week, if real-user data is available. Aim for LCP at most 2.5 seconds, INP at most 200 ms and CLS at most 0.1. Check error rates and logs for `Page data source unavailable`. Confirm that homepage and RSS bodies contain expected content. A 200 response alone can conceal a fallback.

If a deployment regresses, restore the previous known-good Vercel deployment and repeat these checks. Review security exposure before reverting a dependency fix. This change has no database migration. Future schema changes need a separate recovery plan.

The current Content Security Policy restricts base URLs, embedded objects and framing. Before adding script restrictions, use report-only mode on a preview and test Next hydration, analytics, MDX and admin flows. Review workflow permissions, production access, unused secrets and backup restore results quarterly.
