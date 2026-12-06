import { expect, mock, test } from "bun:test";
import { load } from "cheerio";
import { pageMetadata } from "@/lib/seo";
import { RSS_FEEDS, SITE_URL } from "@/lib/site";

const getAffiliationsFromDB = mock(async () => [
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
const getAllPosts = mock(async () => [
  {
    slug: "example-article",
    title: "Example article",
    date: "2026-02-14",
    description: "An article from the public blog",
    image: "/example.png",
  },
]);
const investment = {
  id: "example-investment",
  title: "Example Investment",
  description: "Developer tooling",
  website: "example.com",
  imageUrl: null,
  logo: "/logos/example.png",
  createdAt: new Date("2025-08-19T13:00:00Z"),
  featured: false,
  tier: 2 as const,
  status: null as string | null,
};
const getInvestmentsFromDB = mock(async () => [investment]);

mock.module("@/lib/affiliations", () => ({
  getAffiliationsFromDB,
  getAffiliationLogo: (_title: string, logo: string | null) => logo,
}));
mock.module("@/lib/blog", () => ({ getAllPosts }));
mock.module("@/lib/portfolio-data", () => ({ getInvestmentsFromDB }));
mock.module("@/lib/news", () => ({ getAllNewsOrThrow: mock(async () => []) }));
mock.module("@/lib/data", () => ({
  getJobsFromDB: mock(async () => []),
  getCandidatesFromDB: mock(async () => []),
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
  expect(res.headers.get("cache-control")).toBe("no-store");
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

test("portfolio keeps the site's groups and editorial order in date-sorting readers", async () => {
  const rows = [
    { title: "Knox", status: "defunct", featured: true },
    { title: "Inco", status: "active", featured: false },
    { title: "Eclipse", status: "exited", featured: true },
    { title: "Clique", status: "active", featured: false },
    { title: "Pragma", status: "active", featured: false },
    { title: "Mode", status: "exited", featured: false },
    { title: "Lighter", status: "active", featured: true },
  ];
  getInvestmentsFromDB.mockResolvedValueOnce(rows.map((row, i) => ({
    ...investment,
    ...row,
    id: row.title.toLowerCase(),
    createdAt: new Date(Date.UTC(2026, 11, 6 - i)),
  })));
  const $ = load(await (await portfolio()).text(), { xml: true });
  const items = $("item");
  const titles = items.map((_, item) => $(item).find("title").text()).get();
  const firstExited = titles.indexOf("Mode");
  expect(titles[0]).toBe("Lighter");
  expect(titles.slice(1, firstExited).sort()).toEqual(["Clique", "Inco", "Pragma"]);
  expect(titles.indexOf("Pragma")).toBe(titles.indexOf("Inco") - 1);
  expect(titles.slice(firstExited)).toEqual(["Mode", "Eclipse", "Knox"]);
  const publicationTimes = items.map((_, item) => Date.parse($(item).find("pubDate").text())).get();
  expect(publicationTimes).toEqual(rows.map((_, index) => Date.UTC(2026, 11, 6) - index * 1000));
  expect(items.first().find("dcterms\\:created").text()).toBe("2026-11-30T00:00:00.000Z");
  expect(items.last().find("dcterms\\:created").text()).toBe("2026-12-06T00:00:00.000Z");
  expect(items.first().find("guid").text()).toBe(SITE_URL + "/#rss-investment-lighter");
  expect(items.first().find("category").map((_, node) => $(node).text()).get()).toEqual(["Portfolio", "Active", "Featured"]);
  expect(items.eq(firstExited).find("description").text()).toContain("Exited");
  expect(items.last().find("description").text()).toContain("Ceased Operations");
  expect(items.last().find("category").map((_, node) => $(node).text()).get()).toEqual(["Portfolio", "Ceased Operations", "Featured"]);
});

test("a database failure returns an uncached 503 on the affected feed only", async () => {
  getInvestmentsFromDB.mockRejectedValueOnce(new Error("Database unavailable"));
  const res = await portfolio();
  expect(res.status).toBe(503);
  expect(res.headers.get("cache-control")).toBe("no-store");
  expect((await projects()).status).toBe(200);
});
