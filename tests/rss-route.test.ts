import { beforeEach, expect, mock, test } from "bun:test";
import { load } from "cheerio";
import rssImageReplacements from "@/data/rss-image-replacements.json";
import type { Candidate } from "@/data/candidates";
import type { Job } from "@/data/jobs";
import type { AggregatedNewsItem } from "@/lib/news";
import { RSS_FEEDS, SITE_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

const newsImage = "https://example.com/news.png?width=640&height=480";
const news: AggregatedNewsItem = {
  id: "shared-id",
  title: "Research & <engineering> 🚀\u0000",
  description: "A literal <tag> & a quote",
  url: "/blog/research?source=rss&ref=example",
  image: newsImage,
  type: "blog",
  category: "crypto",
  date: "2026-11-30",
  postedAt: "2026-12-03T08:00:00Z",
  relevance: 0,
};
const job: Job = {
  id: "shared-id",
  title: "Research Engineer",
  company: { name: "Example", logo: "/logos/example.png", website: "", category: "portfolio" },
  link: "https://example.com/apply",
  location: "Remote",
  createdAt: new Date("2026-12-02T10:00:00Z"),
};
const candidate: Candidate = {
  id: "shared-id",
  name: "Public Candidate",
  title: "Engineer",
  bio: "",
  location: "Prague",
  profileImage: "https://example.com/candidate.png",
  remote: true,
  skills: [],
  experience: "3-5",
  visibility: "public",
  availability: "open",
  preferredRoles: [],
  tier: 2,
  featured: false,
  createdAt: "2026-12-04T09:00:00Z",
  socials: { email: "private-contact@example.com" },
};

const getAllNewsOrThrow = mock(async () => [news]);
const getJobsFromDB = mock(async () => [job]);
const getCandidatesFromDB = mock(async () => [
  candidate,
  {
    ...candidate, id: "anonymous-id", visibility: "anonymous",
    name: "Anonymous Real Name", profileImage: "https://example.com/hidden-image.png",
  } satisfies Candidate,
  { ...candidate, id: "inactive-id", availability: "not-looking" } satisfies Candidate,
]);

mock.module("@/lib/news", () => ({ getAllNewsOrThrow }));
mock.module("@/lib/data", () => ({ getJobsFromDB, getCandidatesFromDB }));

const { GET } = await import("@/app/rss.xml/route");
const { GET: getNewsRss } = await import("@/app/(site)/news/rss.xml/route");
const { GET: getJobsRss } = await import("@/app/(site)/jobs/rss.xml/route");
const { GET: getCandidatesRss } = await import("@/app/(site)/candidates/rss.xml/route");

beforeEach(() => {
  getAllNewsOrThrow.mockClear();
  getJobsFromDB.mockClear();
  getCandidatesFromDB.mockClear();
});

test("advertises a reader-compatible channel icon on every RSS feed", async () => {
  const handlers = { all: GET, news: getNewsRss, jobs: getJobsRss, candidates: getCandidatesRss };
  for (const section of ["all", "news", "jobs", "candidates"] as const) {
    const $ = load(await (await handlers[section]()).text(), { xml: true });
    const image = $("channel > image");
    const iconPath = "/rss-images/dcbuilder-feed-v1.png";
    expect(image.find("url").text()).toBe(SITE_URL + iconPath);
    expect(image.find("title").text()).toBe($("channel > title").text());
    expect(image.find("link").text()).toBe($("channel > link").text());
    expect(image.find("width").text()).toBe("144");
    expect(image.find("height").text()).toBe("144");
    expect(await Bun.file(`public${iconPath}`).exists()).toBe(true);
  }
});

test("publishes the three sections newest first and only includes active public profiles", async () => {
  const response = await GET();
  const body = await response.text();
  const $ = load(body, { xml: true });

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("vercel-cdn-cache-control")).toBe("no-store");
  expect(getAllNewsOrThrow).toHaveBeenCalledWith({ includeCompanyTimelineNews: true });
  expect($("rss").attr("version")).toBe("2.0");
  expect($("channel > title").text()).toBe(RSS_FEEDS.all.title);
  expect($("channel > atom\\:link").attr("href")).toBe(SITE_URL + RSS_FEEDS.all.path);
  expect($("item > category").map((_, item) => $(item).text()).get()).toEqual(["Candidates", "News", "Jobs"]);
  expect($("item > link").map((_, item) => $(item).text()).get()).toEqual([
    `${SITE_URL}/candidates?candidate=shared-id`,
    `${SITE_URL}/blog/research?source=rss&ref=example`,
    `${SITE_URL}/jobs?job=shared-id`,
  ]);
  expect($("item > guid[isPermaLink='false']").map((_, item) => $(item).text()).get()).toEqual([
    `${SITE_URL}/#rss-candidate-shared-id`,
    `${SITE_URL}/#rss-news-blog-shared-id`,
    `${SITE_URL}/#rss-job-shared-id`,
  ]);
  expect($("item").eq(1).find("title").text()).toBe("Research & <engineering> 🚀");
  expect($("item").eq(1).find("description").text()).toBe("A literal &lt;tag&gt; &amp; a quote");
  expect($("item").eq(1).find("pubDate").text()).toBe("Thu, 03 Dec 2026 08:00:00 GMT");
  const imageUrls = ["https://example.com/candidate.png", newsImage, SITE_URL + "/logos/example.png"];
  expect($("media\\:content[medium='image']").map((_, image) => $(image).attr("url")).get()).toEqual(imageUrls);
  expect($("media\\:thumbnail").map((_, image) => $(image).attr("url")).get()).toEqual(imageUrls);
  expect(body).not.toContain("anonymous-id");
  expect(body).not.toContain("Anonymous Real Name");
  expect(body).not.toContain("hidden-image.png");
  expect(body).not.toContain("inactive-id");
  expect(body).not.toContain("private-contact@example.com");
});

test("uses a safe public image fallback and skips entries with no usable image", async () => {
  getAllNewsOrThrow.mockResolvedValueOnce([
    { ...news, image: "javascript:void(0)", sourceImage: "https://example.com/source.jpg" },
    { ...news, id: "missing-image", image: "https://secret:token@example.com/image.png" },
  ]);
  const body = await (await getNewsRss()).text();
  const $ = load(body, { xml: true });

  expect($("item > media\\:thumbnail").map((_, image) => $(image).attr("url")).get())
    .toEqual(["https://example.com/source.jpg"]);
  expect(body).not.toContain("secret:token");
});

test("publishes the audited replacement for a known thumbnail", async () => {
  const [original, replacement] = Object.entries(rssImageReplacements)
    .find(([url]) => url.endsWith("/news/avatars/twitter/openai.jpg"))!;
  getAllNewsOrThrow.mockResolvedValueOnce([{ ...news, image: original }]);
  const body = await (await getNewsRss()).text();
  const $ = load(body, { xml: true });

  expect($("item > media\\:thumbnail").attr("url")).toBe(SITE_URL + replacement);
  expect($("item > media\\:content").attr("url")).toBe(SITE_URL + replacement);
  expect(body).not.toContain(original);
});

test.each([
  ["news", getNewsRss, getAllNewsOrThrow, "news-blog"],
  ["jobs", getJobsRss, getJobsFromDB, "job"],
  ["candidates", getCandidatesRss, getCandidatesFromDB, "candidate"],
] as const)("%s feed uses only its source and keeps the combined feed's item IDs", async (section, handler, loader, id) => {
  const res = await handler();
  expect(res.status).toBe(200);
  const $ = load(await res.text(), { xml: true });
  const config = RSS_FEEDS[section];

  expect($("channel > title").text()).toBe(config.title);
  expect($("channel > link").text()).toBe(SITE_URL + config.page);
  expect($("channel > atom\\:link").attr("href")).toBe(SITE_URL + config.path);
  expect($("item")).toHaveLength(1);
  expect($("item > category").text()).toBe(config.label);
  expect($("item > guid").text()).toBe(`${SITE_URL}/#rss-${id}-shared-id`);
  expect(loader).toHaveBeenCalledTimes(1);
  expect(
    getAllNewsOrThrow.mock.calls.length
    + getJobsFromDB.mock.calls.length
    + getCandidatesFromDB.mock.calls.length,
  ).toBe(1);
});

test("caps prolific sections and preserves entries from the other sections", async () => {
  getJobsFromDB.mockResolvedValueOnce(
    Array.from({ length: 30 }, (_, index) => ({
      ...job,
      id: `job-${index}`,
      createdAt: new Date(Date.UTC(2026, 11, 5, index)),
    })),
  );
  getAllNewsOrThrow.mockResolvedValueOnce([
    news,
    { ...news, id: "unsupported-link", url: "javascript:void(0)" },
  ]);
  const $ = load(await (await GET()).text(), { xml: true });
  const categories = $("item > category").map((_, item) => $(item).text()).get();
  expect(categories.filter((category) => category === "Jobs")).toHaveLength(25);
  expect(categories.filter((category) => category === "News")).toHaveLength(1);
  expect(categories.filter((category) => category === "Candidates")).toHaveLength(1);
  expect($("item > link").first().text()).toBe(`${SITE_URL}/jobs?job=job-29`);
});

test("publishes the full News archive without changing the combined feed limit", async () => {
  const archive = Array.from({ length: 1_162 }, (_, index) => ({
    ...news,
    id: `archived-news-${index}`,
    postedAt: new Date(Date.UTC(2026, 11, 5, 0, index)).toISOString(),
  }));
  getAllNewsOrThrow.mockResolvedValueOnce(archive).mockResolvedValueOnce(archive);
  const section = load(await (await getNewsRss()).text(), { xml: true });
  const combined = load(await (await GET()).text(), { xml: true });

  expect(section("item")).toHaveLength(1_162);
  expect(section("item > guid").first().text()).toEndWith("archived-news-1161");
  expect(section("item > guid").last().text()).toEndWith("archived-news-0");
  expect(combined("item > category").filter((_, node) => combined(node).text() === "News")).toHaveLength(25);
});

test("publishes every job in the Jobs feed and uses the opaque World logo in both feeds", async () => {
  const worldLogo = "https://pub-a22f31a467534add843b6cf22cf4f443.r2.dev/investments/world.png";
  const jobs = Array.from({ length: 178 }, (_, index) => ({
    ...job,
    id: `job-${index}`,
    ...(index === 177 ? { company: { ...job.company, name: "World", logo: worldLogo } } : {}),
    createdAt: new Date(Date.UTC(2026, 11, 5, 0, index)),
  }));
  getJobsFromDB.mockResolvedValueOnce(jobs).mockResolvedValueOnce(jobs);
  const section = load(await (await getJobsRss()).text(), { xml: true });
  const combined = load(await (await GET()).text(), { xml: true });

  expect(section("item")).toHaveLength(178);
  expect(section("item > link").first().text()).toBe(`${SITE_URL}/jobs?job=job-177`);
  expect(section("item > link").last().text()).toBe(`${SITE_URL}/jobs?job=job-0`);
  expect(combined("item > category").filter((_, node) => combined(node).text() === "Jobs")).toHaveLength(25);
  for (const feed of [section, combined]) {
    const world = feed("item").filter((_, node) => feed(node).find("title").text().endsWith(" at World"));
    expect(world.find("media\\:content").attr("url")).toBe(`${SITE_URL}/rss-images/world-on-white.webp`);
    expect(world.find("media\\:thumbnail").attr("url")).toBe(`${SITE_URL}/rss-images/world-on-white.webp`);
  }
});

test("returns a retryable uncached error when a source fails", async () => {
  getAllNewsOrThrow.mockRejectedValueOnce(new Error("Database unavailable"));
  const response = await GET();
  expect(response.status).toBe(503);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("vercel-cdn-cache-control")).toBe("no-store");
  expect(response.headers.get("retry-after")).toBe("60");
});

test("advertises the feed alongside the canonical page URL", () => {
  expect(pageMetadata({ title: "News", path: "/news" }).alternates).toEqual({
    canonical: SITE_URL + "/news",
    types: {
      "application/rss+xml": [RSS_FEEDS.news, RSS_FEEDS.all].map((feed) => ({
        url: SITE_URL + feed.path,
        title: feed.title,
      })),
    },
  });
});

test.each([
  ["combined", GET, getAllNewsOrThrow],
  ["news", getNewsRss, getAllNewsOrThrow],
  ["jobs", getJobsRss, getJobsFromDB],
] as const)("%s feed recovers from a transient connection timeout", async (_name, handler, loader) => {
  loader.mockRejectedValueOnce(new Error("Failed query", {
    cause: Object.assign(new Error("connection timeout"), { code: "CONNECT_TIMEOUT" }),
  }));
  const response = await handler();
  expect(response.status).toBe(200);
  expect(loader).toHaveBeenCalledTimes(2);
  expect(await response.text()).toContain("<item>");
});

test("persistent feed failure is not cached and the next request can recover", async () => {
  const error = Object.assign(new Error("connection timeout"), { code: "CONNECT_TIMEOUT" });
  getJobsFromDB.mockRejectedValueOnce(error).mockRejectedValueOnce(error);
  const failed = await getJobsRss();
  expect(failed.status).toBe(503);
  expect(failed.headers.get("cache-control")).toBe("no-store");
  expect(failed.headers.get("vercel-cdn-cache-control")).toBe("no-store");
  expect(failed.headers.get("retry-after")).toBe("60");
  expect(getJobsFromDB).toHaveBeenCalledTimes(2);
  expect((await getJobsRss()).status).toBe(200);
});
