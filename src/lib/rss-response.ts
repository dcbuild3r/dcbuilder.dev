import { getCandidatesFromDB, getJobsFromDB } from "@/lib/data";
import { getAllNewsOrThrow } from "@/lib/news";
import { withDatabaseReadRetry } from "@/lib/database-read-retry";
import { withDataFallback } from "@/lib/resilient-data";
import { renderRssFeed } from "@/lib/rss";
import type { MainRssFeed, RssFeed } from "@/lib/site";

export function respondWithRss(feed: MainRssFeed) {
  const all = feed === "all";
  return rssResponse(feed, async () => {
    const sources = await Promise.all([
      all || feed === "news" ? getAllNewsOrThrow({ includeCompanyTimelineNews: true }) : [],
      all || feed === "jobs" ? getJobsFromDB() : [],
      all || feed === "candidates" ? getCandidatesFromDB() : [],
    ]);
    return renderRssFeed(feed, ...sources);
  });
}

// Read through to the database on each request so committed writes can appear on the next fetch.
const feedCacheHeaders = {
  "Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
};

export async function rssResponse(feed: RssFeed, load: () => Promise<string>) {
  const body = await withDataFallback(
    `rss.${feed}`,
    withDatabaseReadRetry(load),
    null,
    { timeoutMs: 12_000 },
  );

  if (body === null) {
    return new Response("The RSS feed is temporarily unavailable.", {
      status: 503,
      headers: {
        ...feedCacheHeaders,
        "Retry-After": "60",
      },
    });
  }

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      ...feedCacheHeaders,
    },
  });
}
