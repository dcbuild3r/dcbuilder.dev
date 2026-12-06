import { CENTAUR, EPICENTER, PORTAL, WORLD_PORTAL, WORLD_REPOS } from "@/data/projects";
import { getAffiliationLogo, getPublicAffiliations } from "@/lib/affiliations";
import { getPublicAllPosts } from "@/lib/blog";
import { getInvestmentLogoVariants } from "@/lib/investment-branding";
import { getInvestments } from "@/lib/portfolio-data";
import { DEFAULT_PORTFOLIO_SORT, getPortfolioSortSeed, PORTFOLIO_STATUS_LABELS, sortPortfolioInvestments } from "@/lib/portfolio-order";
import { renderRssChannel, rssImageUrl, rssTimestamp, type FeedItem } from "@/lib/rss";
import { rssResponse } from "@/lib/rss-response";
import { SITE_URL, type MainRssFeed, type RssFeed } from "@/lib/site";

type SiteFeed = Exclude<RssFeed, MainRssFeed>;

const loadItems: Record<SiteFeed, () => Promise<FeedItem[]>> = {
  about: async () => (await getPublicAffiliations()).map((affiliation) => ({
    id: `affiliation-${affiliation.id}`,
    category: "Affiliations",
    title: `${affiliation.role} at ${affiliation.title}`,
    url: `${SITE_URL}/about#affiliation-${encodeURIComponent(affiliation.id)}`,
    date: rssTimestamp(affiliation.createdAt),
    description: [
      [affiliation.dateBegin, affiliation.dateEnd].filter(Boolean).join(" to "),
      affiliation.description,
    ].filter(Boolean).join("\n\n"),
    image: rssImageUrl(getAffiliationLogo(affiliation.title, affiliation.logo)),
  })),
  blog: async () => (await getPublicAllPosts()).map((post) => ({
    id: `news-blog-blog-${post.slug}`,
    category: "Blog",
    title: post.title,
    url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
    date: rssTimestamp(post.date),
    description: post.description,
    image: rssImageUrl(post.image),
  })),
  projects: async () => [
    { ...WORLD_PORTAL, id: "world-portal", url: `${SITE_URL}/projects#wp-title` },
    { ...PORTAL, id: "portal", url: `https://${PORTAL.domain}`, description: PORTAL.lead + " " + PORTAL.description },
    { ...EPICENTER, id: "epicenter", url: `https://${EPICENTER.domain}`, description: EPICENTER.lead + " " + EPICENTER.description },
    ...WORLD_REPOS.map(({ repo, title, url, description, logo }) => ({ id: repo, title, url, description, image: logo })),
    { ...CENTAUR, id: CENTAUR.repo },
  ].map((project) => ({
    ...project,
    id: `project-${project.id}`,
    category: "Projects",
    image: rssImageUrl("image" in project ? project.image : undefined),
  })),
  portfolio: async () => {
    const investments = await getInvestments();
    return sortPortfolioInvestments(investments, DEFAULT_PORTFOLIO_SORT, getPortfolioSortSeed()).map((investment) => {
      const { status } = investment;
      const statusLabel = PORTFOLIO_STATUS_LABELS[status === "exited" || status === "defunct" ? status : "active"];
      const additionalCategories = investment.featured ? [statusLabel, "Featured"] : [statusLabel];
      return {
        id: `investment-${investment.id}`,
        category: "Portfolio",
        additionalCategories,
        title: investment.title,
        url: `${SITE_URL}/portfolio#investment-${encodeURIComponent(investment.id)}`,
        date: rssTimestamp(investment.createdAt),
        description: [additionalCategories.join(" · "), investment.description].filter(Boolean).join("\n\n"),
        image: rssImageUrl(getInvestmentLogoVariants(investment.title, investment.logo)?.light),
      };
    });
  },
};

export function respondWithSiteRss(feed: SiteFeed) {
  return rssResponse(feed, async () => renderRssChannel(feed, await loadItems[feed]()));
}
