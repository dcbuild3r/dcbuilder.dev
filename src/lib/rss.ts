import type { Candidate } from "@/data/candidates";
import type { Job } from "@/data/jobs";
import type { AggregatedNewsItem } from "@/lib/news";
import { RSS_PATH, RSS_TITLE, SITE_URL } from "@/lib/site";

const ITEMS_PER_SECTION = 25;

interface FeedItem {
  id: string;
  category: "News" | "Jobs" | "Candidates";
  title: string;
  url: string;
  date: number | undefined;
  description?: string;
}

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeXml(value: string) {
  // XML 1.0 excludes most control characters and unpaired surrogates.
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/[&<>"']/g, (character) => entities[character]);
}

function timestamp(date?: string | Date) {
  const time = date ? new Date(date).getTime() : NaN;
  return Number.isFinite(time) ? time : undefined;
}

function latestFirst(a: FeedItem, b: FeedItem) {
  return (b.date ?? -Infinity) - (a.date ?? -Infinity) || a.id.localeCompare(b.id);
}

function newsLink(href: string) {
  if (!href.trim()) return null;
  try {
    const url = new URL(href, SITE_URL);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function renderRssFeed(news: AggregatedNewsItem[], jobs: Job[], candidates: Candidate[]) {
  const newsItems = news.flatMap<FeedItem>((item) => {
    const url = newsLink(item.url);
    if (!url) return [];
    return [{
      id: `news-${item.type}-${item.id}`,
      category: "News",
      title: item.title,
      url,
      date: timestamp(item.postedAt) ?? timestamp(item.date),
      description: item.description,
    }];
  });
  const jobItems = jobs.map<FeedItem>((job) => ({
    id: `job-${job.id}`,
    category: "Jobs",
    title: `${job.title} at ${job.company.name}`,
    url: `${SITE_URL}/jobs?job=${encodeURIComponent(job.id)}`,
    date: timestamp(job.createdAt),
    description: job.location || (job.remote ? "Remote" : undefined),
  }));
  const candidateItems = candidates
    .filter((candidate) => candidate.visibility === "public" && candidate.availability !== "not-looking")
    .map<FeedItem>((candidate) => ({
      id: `candidate-${candidate.id}`,
      category: "Candidates",
      title: candidate.title ? `${candidate.name} · ${candidate.title}` : candidate.name,
      url: `${SITE_URL}/candidates?candidate=${encodeURIComponent(candidate.id)}`,
      date: timestamp(candidate.createdAt),
      description: candidate.location,
    }));

  const items = [newsItems, jobItems, candidateItems]
    .flatMap((section) => section.sort(latestFirst).slice(0, ITEMS_PER_SECTION))
    .sort(latestFirst)
    .map((item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="false">${escapeXml(`${SITE_URL}/#rss-${encodeURIComponent(item.id)}`)}</guid>
      <category>${item.category}</category>${item.date !== undefined ? `\n      <pubDate>${new Date(item.date).toUTCString()}</pubDate>` : ""}${item.description ? `\n      <description>${escapeXml(escapeXml(item.description))}</description>` : ""}
    </item>`);

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${RSS_TITLE}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>News, job openings, and public candidate profiles from dcbuilder.dev.</description>
    <language>en</language>
    <atom:link href="${escapeXml(SITE_URL + RSS_PATH)}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;
}
