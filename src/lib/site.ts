export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://dcbuilder.dev").replace(/\/+$/, "");
export const SITE_NAME = "dcbuilder";
export const SITE_TITLE = "dcbuilder.eth";
export const SITE_DESCRIPTION =
	"Research, Engineering, Angel Investing in cryptography, distributed systems, and AI";
export const TWITTER_HANDLE = "@dcbuilder";
export const MCP_URL = "https://mcp.dcbuilder.dev/mcp";
export const RSS_SECTIONS = ["news", "jobs", "candidates"] as const;
export type RssSection = (typeof RSS_SECTIONS)[number];
export type RssFeed = "all" | RssSection;

export const RSS_FEEDS = {
  all: {
    path: "/rss.xml",
    page: "",
    label: "All updates",
    title: "dcbuilder.dev News, Jobs, and Candidates",
    description: "News, job openings, and public candidate profiles from dcbuilder.dev.",
  },
  news: {
    path: "/news/rss.xml",
    page: "/news",
    label: "News",
    title: "dcbuilder.dev News",
    description: "Curated articles, blog posts, and announcements from dcbuilder.dev.",
  },
  jobs: {
    path: "/jobs/rss.xml",
    page: "/jobs",
    label: "Jobs",
    title: "dcbuilder.dev Jobs",
    description: "Job openings at companies in the dcbuilder.dev network.",
  },
  candidates: {
    path: "/candidates/rss.xml",
    page: "/candidates",
    label: "Candidates",
    title: "dcbuilder.dev Candidates",
    description: "Active public candidate profiles from dcbuilder.dev.",
  },
} as const;
