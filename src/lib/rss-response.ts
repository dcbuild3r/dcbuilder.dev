import { getPublicCandidatesFromDB, getPublicJobsFromDB } from "@/lib/data";
import { getPublicAllNews } from "@/lib/news";
import { withDataFallback } from "@/lib/resilient-data";
import { renderRssFeed } from "@/lib/rss";
import type { RssFeed } from "@/lib/site";

export async function respondWithRss(feed: RssFeed) {
  const all = feed === "all";
  const sources = await withDataFallback(
    `rss.${feed}`,
    Promise.all([
      all || feed === "news" ? getPublicAllNews({ includeCompanyTimelineNews: true }) : [],
      all || feed === "jobs" ? getPublicJobsFromDB() : [],
      all || feed === "candidates" ? getPublicCandidatesFromDB() : [],
    ]),
    null,
    { timeoutMs: 8_000 },
  );

  if (!sources) {
    return new Response("The RSS feed is temporarily unavailable.", {
      status: 503,
      headers: {
        "Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
        "Retry-After": "60",
      },
    });
  }

  return new Response(renderRssFeed(feed, ...sources), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60",
      "Vercel-CDN-Cache-Control": "public, s-maxage=60",
    },
  });
}
