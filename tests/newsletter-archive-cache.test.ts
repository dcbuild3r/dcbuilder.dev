import { afterEach, expect, mock, test } from "bun:test";

const originalNodeEnv = process.env.NODE_ENV;
afterEach(() => {
  Object.assign(process.env, { NODE_ENV: originalNodeEnv });
  mock.restore();
});

test("archive cache rejects failures, recovers on the next request, and retains last good data", async () => {
  const campaign = {
    id: "campaign-1",
    publicSlug: "weekly-news",
    subject: "Weekly news",
    previewText: "Updates",
    newsletterType: "news",
    sentAt: new Date("2026-12-01T10:00:00Z"),
    archiveCorrectedAt: null,
    renderedHtml: "<p>Updates</p>",
  };
  const unavailable = new Error("database unavailable");
  const list = mock(async () => [campaign]).mockRejectedValueOnce(unavailable);
  const detail = mock(async () => ({ campaign, matchedByLegacyId: false }))
    .mockRejectedValueOnce(unavailable);
  mock.module("@/services/newsletter", () => ({
    listSentNewsletterCampaigns: list,
    findSentNewsletterCampaignForArchive: detail,
  }));

  const rejectedKeys: string[] = [];
  const stored = new Map<string, unknown>();
  // Model Next's successful-value cache and stale-value retention on revalidation.
  mock.module("next/cache", () => ({
    unstable_cache: (loader: (...args: unknown[]) => Promise<unknown>, keys: string[]) =>
      async (...args: unknown[]) => {
        const key = JSON.stringify([keys, args]);
        try {
          const result = await loader(...args);
          stored.set(key, JSON.parse(JSON.stringify(result)));
          return stored.get(key);
        } catch (error) {
          rejectedKeys.push(key);
          if (stored.has(key)) return stored.get(key);
          throw error;
        }
      },
  }));
  Object.assign(process.env, { NODE_ENV: "production" });
  const { loadPublicNewsletterArchive, loadPublicNewsletterCampaign } = await import(
    "../src/lib/newsletter-archive"
  );
  const log = mock(() => {});
  const originalError = console.error;
  console.error = log;
  try {
    expect(await loadPublicNewsletterArchive()).toEqual({ available: false, campaigns: [] });
    expect(await loadPublicNewsletterCampaign("weekly-news")).toEqual({
      available: false, campaign: null, redirectTo: null,
    });
    expect(stored.size).toBe(0);
    expect(rejectedKeys).toHaveLength(2);

    const archive = await loadPublicNewsletterArchive();
    const page = await loadPublicNewsletterCampaign("weekly-news");
    expect(archive).toEqual({ available: true, campaigns: [campaign] });
    expect(page).toEqual({ available: true, campaign, redirectTo: null });
    expect(archive.campaigns[0].sentAt).toBeInstanceOf(Date);
    expect(stored.size).toBe(2);

    list.mockRejectedValueOnce(unavailable);
    detail.mockRejectedValueOnce(unavailable);
    expect(await loadPublicNewsletterArchive()).toEqual(archive);
    expect(await loadPublicNewsletterCampaign("weekly-news")).toEqual(page);
    expect(rejectedKeys).toHaveLength(4);
  } finally {
    console.error = originalError;
  }
});
