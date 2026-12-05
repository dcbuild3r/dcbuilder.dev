import { beforeEach, expect, mock, test } from "bun:test";
import { load } from "cheerio";
import type { Candidate } from "@/data/candidates";
import type { Job } from "@/data/jobs";
import type { AggregatedNewsItem } from "@/lib/news";
import { RSS_PATH, RSS_TITLE, SITE_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

const news: AggregatedNewsItem = {
  id: "shared-id",
  title: "Research & <engineering> 🚀\u0000",
  description: "A literal <tag> & a quote",
  url: "/blog/research?source=rss&ref=example",
  type: "blog",
  category: "crypto",
  date: "2026-11-30",
  postedAt: "2026-12-03T08:00:00Z",
  relevance: 0,
};
const job: Job = {
  id: "shared-id",
  title: "Research Engineer",
  company: { name: "Example", logo: "", website: "", category: "portfolio" },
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

const getPublicAllNews = mock(async (_options: { includeCompanyTimelineNews: boolean }) => [news]);
const getPublicJobsFromDB = mock(async () => [job]);
const getPublicCandidatesFromDB = mock(async () => [
  candidate,
  { ...candidate, id: "anonymous-id", visibility: "anonymous", name: "Anonymous Real Name" } satisfies Candidate,
  { ...candidate, id: "inactive-id", availability: "not-looking" } satisfies Candidate,
]);

mock.module("@/lib/news", () => ({ getPublicAllNews }));
mock.module("@/lib/data", () => ({ getPublicJobsFromDB, getPublicCandidatesFromDB }));

const { GET } = await import("@/app/rss.xml/route");

beforeEach(() => {
  getPublicAllNews.mockClear();
});

test("publishes the three sections newest first and only includes active public profiles", async () => {
  const response = await GET();
  const body = await response.text();
  const $ = load(body, { xml: true });

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
  expect(getPublicAllNews).toHaveBeenCalledWith({ includeCompanyTimelineNews: true });
  expect($("rss").attr("version")).toBe("2.0");
  expect($("channel > title").text()).toBe(RSS_TITLE);
  expect($("channel > atom\\:link").attr("href")).toBe(SITE_URL + RSS_PATH);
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
  expect(body).not.toContain("anonymous-id");
  expect(body).not.toContain("Anonymous Real Name");
  expect(body).not.toContain("inactive-id");
  expect(body).not.toContain("private-contact@example.com");
});

test("caps prolific sections and preserves entries from the other sections", async () => {
  getPublicJobsFromDB.mockResolvedValueOnce(
    Array.from({ length: 30 }, (_, index) => ({
      ...job,
      id: `job-${index}`,
      createdAt: new Date(Date.UTC(2026, 11, 5, index)),
    })),
  );
  getPublicAllNews.mockResolvedValueOnce([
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

test("returns a retryable uncached error when a source fails", async () => {
  getPublicAllNews.mockRejectedValueOnce(new Error("Database unavailable"));
  const response = await GET();
  expect(response.status).toBe(503);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("retry-after")).toBe("60");
});

test("advertises the feed alongside the canonical page URL", () => {
  expect(pageMetadata({ title: "News", path: "/news" }).alternates).toEqual({
    canonical: SITE_URL + "/news",
    types: { "application/rss+xml": [{ url: SITE_URL + RSS_PATH, title: RSS_TITLE }] },
  });
});
