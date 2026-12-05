import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InvestmentCard } from "@/components/InvestmentCard";
import { sortPortfolioInvestments } from "@/lib/portfolio-order";
import type { Investment, SortOption } from "@/types/investments";

function investment(title: string, status: string | null, overrides: Partial<Investment> = {}): Investment {
  return { title, status, tier: 4, featured: false, description: null, imageUrl: null, logo: null, ...overrides };
}

const portfolio = [
  investment("PIN AI", "defunct", { tier: 1, featured: true }),
  investment("Succinct", "exited", { tier: 2 }),
  investment("Knox", "defunct"),
  investment("Eclipse", "exited", { tier: 1, featured: true }),
  investment("Mode", "exited"),
  investment("Zenith", "active"),
  investment("Active featured", "active", { tier: 2, featured: true }),
  investment("Legacy", null),
];

describe("portfolio status ordering", () => {
  test("relevance shows the featured order before other featured investments", () => {
    const titles = [
      "Lighter", "Prime Intellect", "Lucis", "Monad", "Exo", "Morpho", "Friend",
      "Octet", "v12.sh", "Accountable", "Runner", "Bagel", "Praxis", "Phylax", "OWN",
    ];
    const featured = titles.map((title, index) =>
      investment(title, "active", { featured: true, tier: index < 6 ? 1 : 2 })
    );
    const mega = investment("Mega", "active", { featured: true, tier: 1 });
    const sealgate = investment("Sealgate", "active", { tier: 2 });
    const investments = [mega, sealgate, ...featured.reverse()];

    expect(sortPortfolioInvestments(investments, "relevance", "all").map(i => i.title)).toEqual([
      ...titles, "Mega", "Sealgate",
    ]);
    expect(sortPortfolioInvestments(
      investments.filter(i => i.featured), "relevance", "featured"
    ).map(i => i.title)).toEqual([...titles, "Mega"]);
  });

  test("relevance applies the requested positions in non-featured investments", () => {
    const positions = ["Agora", "Berachain", "Clique", "Inco", "Mizu", "Pragma", "Rhinestone", "Ritual", "Sorella"];
    const sorted = sortPortfolioInvestments(
      [...portfolio, ...positions.map(title => investment(title, "active"))],
      "relevance",
      "all"
    );
    const titles = sorted.map(i => i.title);

    expect(titles.slice(0, 2)).toEqual(["Active featured", "Ritual"]);
    const cliqueIndex = titles.indexOf("Clique");
    expect(titles.slice(cliqueIndex, cliqueIndex + 3)).toEqual(["Clique", "Sorella", "Mizu"]);
    expect(titles.indexOf("Agora")).toBe(titles.indexOf("Rhinestone") + 1);
    expect(titles.indexOf("Pragma")).toBe(titles.indexOf("Inco") - 1);
    expect(titles.indexOf("Berachain")).toBe(titles.indexOf("Mode") - 1);
  });

  for (const sort of ["relevance", "alphabetical", "alphabetical-desc"] satisfies SortOption[]) {
    test(`${sort} keeps all active investments before exits and ceased operations last`, () => {
      const sorted = sortPortfolioInvestments(portfolio, sort, "all");
      expect(sorted.slice(0, 3).map(i => i.status ?? "active")).toEqual(["active", "active", "active"]);
      expect(sorted.slice(3, 6).map(i => i.status)).toEqual(["exited", "exited", "exited"]);
      expect(sorted.slice(6).map(i => i.status)).toEqual(["defunct", "defunct"]);
      expect(new Set(sorted)).toEqual(new Set(portfolio));
    });
  }

  test("alphabetical sorting applies within each status group", () => {
    expect(sortPortfolioInvestments(portfolio, "alphabetical", "all").map(i => i.title)).toEqual([
      "Active featured", "Legacy", "Zenith", "Eclipse", "Mode", "Succinct", "Knox", "PIN AI",
    ]);
    expect(sortPortfolioInvestments(portfolio, "alphabetical-desc", "all").map(i => i.title)).toEqual([
      "Zenith", "Legacy", "Active featured", "Succinct", "Mode", "Eclipse", "PIN AI", "Knox",
    ]);
  });

  test("relevance preserves featured priority and deterministic shuffling without mutating input", () => {
    const before = [...portfolio];
    const sorted = sortPortfolioInvestments(portfolio, "relevance", "all");
    expect(sorted[0].title).toBe("Active featured");
    expect(sortPortfolioInvestments(portfolio, "relevance", "all")).toEqual(sorted);
    expect(portfolio).toEqual(before);
  });

  test("filtered subsets and empty groups retain status precedence", () => {
    const filtered = portfolio.filter(i => i.tier <= 2);
    expect(sortPortfolioInvestments(filtered, "relevance", "main").map(i => i.status)).toEqual([
      "active", "exited", "exited", "defunct",
    ]);
    expect(sortPortfolioInvestments([], "relevance", "all")).toEqual([]);
  });
});

describe("portfolio status labels", () => {
  test("exited cards display Exited and no NEW or ceased-operations label", () => {
    const markup = renderToStaticMarkup(createElement(InvestmentCard, {
      investment: investment("Succinct", "exited", { createdAt: new Date() }),
    }));
    expect(markup).toContain("Exited</span>");
    expect(markup).not.toContain("Ceased Operations");
    expect(markup).not.toContain("NEW</span>");
  });

  test("defunct cards display Ceased Operations", () => {
    const markup = renderToStaticMarkup(createElement(InvestmentCard, {
      investment: investment("Knox", "defunct"),
    }));
    expect(markup).toContain("Ceased Operations</span>");
    expect(markup).not.toContain("Exited</span>");
  });
});

describe("portfolio logo banners", () => {
  for (const [title, status, color] of [
    ["Bagel", "active", "#AE3E06"],
    ["Modulus Labs", "exited", "#000000"],
  ] as const) {
    test(`${title} uses its logo background without a white frame`, () => {
      const markup = renderToStaticMarkup(createElement(InvestmentCard, {
        investment: investment(title, status, { logo: "/logo.png" }),
      }));

      expect(markup).toContain(`style="background:${color}"`);
      expect(markup).not.toContain("bg-white");
    });
  }
});
