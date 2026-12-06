import { expect, mock, test } from "bun:test";
import { load } from "cheerio";
import { pageMetadata } from "@/lib/seo";
import { RSS_FEEDS, SITE_URL } from "@/lib/site";

const getPublicAffiliations = mock(async () => [
  {
    id: "example",
    title: "Example Foundation",
    role: "Engineer",
    dateBegin: "Jan 2024",
    dateEnd: "Present",
    description: "Protocol engineering",
    logo: "/logos/example.png",
    createdAt: new Date("2024-01-15T00:00:00Z"),
  },
]);
const getPublicAllPosts = mock(async () => [
  {
    slug: "example-article",
    title: "Example article",
    date: "2026-02-14",
    description: "An article from the public blog",
    image: "/example.png",
  },
]);
const getInvestments = mock(async () => [
  {
    id: "example-investment",
    title: "Example Investment",
    description: "Developer tooling",
    website: "example.com",
    logo: "/logos/example.png",
    createdAt: new Date("2025-08-19T13:00:00Z"),
  },
]);

mock.module("@/lib/affiliations", () => ({
  getPublicAffiliations,
  getAffiliationLogo: (_title: string, logo: string | null) => logo,
}));
mock.module("@/lib/blog", () => ({ getPublicAllPosts }));
mock.module("@/lib/portfolio-data", () => ({ getInvestments }));
mock.module("@/lib/news", () => ({ getPublicAllNews: mock(async () => []) }));
mock.module("@/lib/data", () => ({
  getPublicJobsFromDB: mock(async () => []),
  getPublicCandidatesFromDB: mock(async () => []),
}));

const { GET: about } = await import("@/app/(site)/about/rss.xml/route");
const { GET: blog } = await import("@/app/(site)/blog/rss.xml/route");
const { GET: projects } = await import("@/app/(site)/projects/rss.xml/route");
const { GET: portfolio } = await import("@/app/(site)/portfolio/rss.xml/route");
const routes = { about, blog, projects, portfolio };

test.each(["about", "blog", "projects", "portfolio"] as const)("%s feed is branded and discoverable", async (section) => {
  const res = await routes[section]();
  const $ = load(await res.text(), { xml: true });
  const channel = RSS_FEEDS[section];

  expect(res.headers.get("content-type")).toContain("application/rss+xml");
  expect($("channel > title").text()).toBe(channel.title);
  expect($("channel > atom\\:link").attr("href")).toBe(SITE_URL + channel.path);
  expect($("channel > image > url").text()).toBe(SITE_URL + "/rss-images/dcbuilder-feed-v1.png");
  expect($("item > category").first().text()).toBe(channel.label);
  expect(pageMetadata({ title: channel.title, path: channel.page }).alternates?.types?.["application/rss+xml"])
    .toContainEqual({ url: SITE_URL + channel.path, title: channel.title });
});

test("affiliations point to public profile sections and include the dates", async () => {
  const $ = load(await (await about()).text(), { xml: true });
  expect($("item > link").text()).toBe(SITE_URL + "/about#affiliation-example");
  expect($("item > description").text()).toContain("Jan 2024 to Present");
});

test("blog uses the published date and preserves blog post IDs from the News feed", async () => {
  const $ = load(await (await blog()).text(), { xml: true });
  expect($("item > link").text()).toBe(SITE_URL + "/blog/example-article");
  expect($("item > pubDate").text()).toBe("Sat, 14 Feb 2026 00:00:00 GMT");
  expect($("item > guid").text()).toBe(SITE_URL + "/#rss-news-blog-blog-example-article");
});

test("projects includes both products and open-source contributions with real links", async () => {
  const $ = load(await (await projects()).text(), { xml: true });
  const links = $("item > link").map((_, item) => $(item).text()).get();
  expect(links).toHaveLength(10);
  expect(links).toContain(SITE_URL + "/projects#wp-title");
  expect(links).toContain("https://portal.convergencelabs.xyz");
  expect(links).toContain("https://github.com/worldcoin/semaphore-rs");
  expect(links).toContain("https://github.com/paradigmxyz/centaur");
  expect($("item > pubDate")).toHaveLength(0);
});

test("portfolio links to the original investment card regardless of website URL", async () => {
  const $ = load(await (await portfolio()).text(), { xml: true });
  expect($("item > link").text()).toBe(SITE_URL + "/portfolio#investment-example-investment");
});

test("a database failure returns an uncached 503 on the affected feed only", async () => {
  getInvestments.mockRejectedValueOnce(new Error("Database unavailable"));
  const res = await portfolio();
  expect(res.status).toBe(503);
  expect(res.headers.get("cache-control")).toBe("no-store");
  expect((await projects()).status).toBe(200);
});
