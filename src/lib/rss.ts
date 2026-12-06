import type { Candidate } from "@/data/candidates";
import type { Job } from "@/data/jobs";
import rssImageReplacements from "@/data/rss-image-replacements.json";
import type { AggregatedNewsItem } from "@/lib/news";
import { getNormalizedLogoSrc } from "@/lib/news-images";
import { RSS_FEEDS, SITE_URL, type MainRssFeed, type RssFeed } from "@/lib/site";

const ITEMS_PER_SECTION = 25;
const FEED_ICON_PATH = "/rss-images/dcbuilder-feed-v1.png";
const FEED_ICON_SIZE = 144;
const imageReplacements: Readonly<Record<string, string>> = rssImageReplacements;

export interface FeedItem {
  id: string;
  category: (typeof RSS_FEEDS)[Exclude<RssFeed, "all">]["label"];
  additionalCategories?: readonly string[];
  title: string;
  url: string;
  date?: number;
  dateCreated?: number;
  description?: string;
  image?: string;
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

export function rssTimestamp(date?: string | Date) {
  const time = date ? new Date(date).getTime() : NaN;
  return Number.isFinite(time) ? time : undefined;
}

function latestFirst(a: FeedItem, b: FeedItem) {
  return (b.date ?? -Infinity) - (a.date ?? -Infinity) || a.id.localeCompare(b.id);
}

function rssWebUrl(href: string) {
  if (!href.trim()) return null;
  try {
    const url = new URL(href, SITE_URL);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function rssImageUrl(...sources: Array<string | null | undefined>) {
  for (const source of sources) {
    if (!source) continue;
    const href = getNormalizedLogoSrc(source);
    if (!/^(https?:\/\/|\/)/i.test(href)) continue;
    const url = rssWebUrl(href);
    if (url) {
      const replacement = imageReplacements[url];
      return replacement ? SITE_URL + replacement : url;
    }
  }
}

export function renderRssFeed(feed: MainRssFeed, news: AggregatedNewsItem[], jobs: Job[], candidates: Candidate[]) {
  const newsItems = news.flatMap<FeedItem>((item) => {
    const url = rssWebUrl(item.url);
    if (!url) return [];
    return [{
      id: `news-${item.type}-${item.id}`,
      category: "News",
      title: item.title,
      url,
      date: rssTimestamp(item.postedAt) ?? rssTimestamp(item.date),
      description: item.description,
      image: rssImageUrl(item.image, item.sourceImage, item.companyLogo, item.portfolioCompany?.logo),
    }];
  });
  const jobItems = jobs.map<FeedItem>((job) => ({
    id: `job-${job.id}`,
    category: "Jobs",
    title: `${job.title} at ${job.company.name}`,
    url: `${SITE_URL}/jobs?job=${encodeURIComponent(job.id)}`,
    date: rssTimestamp(job.createdAt),
    description: job.location || (job.remote ? "Remote" : undefined),
    image: rssImageUrl(job.company.logo),
  }));
  const candidateItems = candidates
    .filter((candidate) => candidate.visibility === "public" && candidate.availability !== "not-looking")
    .map<FeedItem>((candidate) => ({
      id: `candidate-${candidate.id}`,
      category: "Candidates",
      title: candidate.title ? `${candidate.name} · ${candidate.title}` : candidate.name,
      url: `${SITE_URL}/candidates?candidate=${encodeURIComponent(candidate.id)}`,
      date: rssTimestamp(candidate.createdAt),
      description: candidate.location,
      image: rssImageUrl(candidate.profileImage),
    }));

  const sections = { news: newsItems, jobs: jobItems, candidates: candidateItems };
  const selectedItems = feed === "all"
    ? Object.values(sections).flatMap((section) => section.sort(latestFirst).slice(0, ITEMS_PER_SECTION))
    : sections[feed];
  if (feed === "candidates") {
    selectedItems.sort(latestFirst).splice(ITEMS_PER_SECTION);
  }
  return renderRssChannel(feed, selectedItems);
}

export function renderRssChannel(feed: RssFeed, entries: FeedItem[]) {
  const orderedEntries = feed === "portfolio" ? entries : [...entries].sort(latestFirst);
  const items = orderedEntries
    .map((item) => {
      const image = item.image ? escapeXml(item.image) : undefined;
      const categories = [item.category, ...(item.additionalCategories ?? [])]
        .map((category) => `<category>${escapeXml(category)}</category>`)
        .join("\n      ");
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="false">${escapeXml(`${SITE_URL}/#rss-${encodeURIComponent(item.id)}`)}</guid>
      ${categories}${item.date !== undefined ? `\n      <pubDate>${new Date(item.date).toUTCString()}</pubDate>` : ""}${item.dateCreated !== undefined ? `\n      <dcterms:created>${new Date(item.dateCreated).toISOString()}</dcterms:created>` : ""}${item.description ? `\n      <description>${escapeXml(escapeXml(item.description))}</description>` : ""}
${image ? `      <media:content url="${image}" medium="image" />
      <media:thumbnail url="${image}" />
` : ""}    </item>`;
    });

  const channel = RSS_FEEDS[feed];
  const channelTitle = escapeXml(channel.title);
  const channelLink = escapeXml(SITE_URL + channel.page);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"${feed === "portfolio" ? ' xmlns:dcterms="http://purl.org/dc/terms/"' : ""}>
  <channel>
    <title>${channelTitle}</title>
    <link>${channelLink}</link>
    <description>${escapeXml(channel.description)}</description>
    <language>en</language>
    <image>
      <url>${escapeXml(SITE_URL + FEED_ICON_PATH)}</url>
      <title>${channelTitle}</title>
      <link>${channelLink}</link>
      <width>${FEED_ICON_SIZE}</width>
      <height>${FEED_ICON_SIZE}</height>
    </image>
    <atom:link href="${escapeXml(SITE_URL + channel.path)}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;
}
