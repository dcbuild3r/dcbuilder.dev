import { getPublicCandidatesFromDB, getPublicJobsFromDB } from "@/lib/data";
import { getPublicAllNews } from "@/lib/news";
import { withDataFallback } from "@/lib/resilient-data";
import { renderRssFeed } from "@/lib/rss";
import type { MainRssFeed, RssFeed } from "@/lib/site";

export function respondWithRss(feed: MainRssFeed) {
  const all = feed === "all";
  return rssResponse(feed, async () => {
    const sources = await Promise.all([
      all || feed === "news" ? getPublicAllNews({ includeCompanyTimelineNews: true }) : [],
      all || feed === "jobs" ? getPublicJobsFromDB() : [],
      all || feed === "candidates" ? getPublicCandidatesFromDB() : [],
    ]);
    return renderRssFeed(feed, ...sources);
  });
}

export async function rssResponse(feed: RssFeed, load: () => Promise<string>) {
  const body = await withDataFallback(
    `rss.${feed}`,
    load(),
    null,
    { timeoutMs: 8_000 },
  );

  if (body === null) {
    return new Response("The RSS feed is temporarily unavailable.", {
      status: 503,
      headers: {
        "Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
        "Retry-After": "60",
      },
    });
  }

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60",
      "Vercel-CDN-Cache-Control": "public, s-maxage=60",
    },
  });
}
