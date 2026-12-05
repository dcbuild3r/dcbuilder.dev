import { getPublicCandidatesFromDB, getPublicJobsFromDB } from "@/lib/data";
import { getPublicAllNews } from "@/lib/news";
import { withDataFallback } from "@/lib/resilient-data";
import { renderRssFeed } from "@/lib/rss";

export async function GET() {
  const sources = await withDataFallback(
    "rss.items",
    Promise.all([
      getPublicAllNews({ includeCompanyTimelineNews: true }),
      getPublicJobsFromDB(),
      getPublicCandidatesFromDB(),
    ]),
    null,
    { timeoutMs: 8_000 },
  );

  if (!sources) {
    return new Response("The RSS feed is temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  return new Response(renderRssFeed(...sources), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60",
    },
  });
}
