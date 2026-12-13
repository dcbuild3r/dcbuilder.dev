export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://dcbuilder.dev").replace(/\/+$/, "");
export const SITE_NAME = "dcbuilder";
export const SITE_TITLE = "dcbuilder.eth";
export const SITE_DESCRIPTION =
	"Research, Engineering, Angel Investing in cryptography, distributed systems, and AI";
export const TWITTER_HANDLE = "@dcbuilder";
export const MCP_URL = "https://mcp.dcbuilder.dev/mcp";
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
  about: {
    path: "/about/rss.xml",
    page: "/about",
    label: "Affiliations",
    title: "dcbuilder.dev Affiliations",
    description: "Current and past affiliations from dcbuilder.dev.",
  },
  blog: {
    path: "/blog/rss.xml",
    page: "/blog",
    label: "Blog",
    title: "dcbuilder.dev Blog",
    description: "Published articles from the dcbuilder.dev blog.",
  },
  projects: {
    path: "/projects/rss.xml",
    page: "/projects",
    label: "Projects",
    title: "dcbuilder.dev Projects",
    description: "Open-source identity and cryptography infrastructure and sovereign agentic software projects.",
  },
  portfolio: {
    path: "/portfolio/rss.xml",
    page: "/portfolio",
    label: "Portfolio",
    title: "dcbuilder.dev Portfolio",
    description: "Angel investments in cryptography, infrastructure, and AI.",
  },
} as const;

export type RssFeed = keyof typeof RSS_FEEDS;
export type MainRssFeed = "all" | "news" | "jobs" | "candidates";
