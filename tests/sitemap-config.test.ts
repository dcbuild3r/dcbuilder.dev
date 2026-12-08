import { describe, expect, test } from "bun:test";

describe("sitemap runtime mode", () => {
  test("forces runtime rendering instead of build-time prerendering", async () => {
    const sitemapModule = await import("../src/app/sitemap");
    const revalidate =
      "revalidate" in sitemapModule
        ? (sitemapModule as { revalidate?: number }).revalidate
        : undefined;

    expect(sitemapModule.dynamic).toBe("force-dynamic");
    expect(revalidate).toBeUndefined();
  });
});

test("includes the newsletter archive even if blog data is unavailable", async () => {
  const { mock } = await import("bun:test");
  const schema = await import("../src/db/schema");
  mock.module("@/db", () => ({
    ...schema,
    db: { select: () => ({ from: () => ({ where: () => ({
      orderBy: async () => { throw new Error("database unavailable"); },
    }) }) }) },
  }));
  const { default: sitemap } = await import("../src/app/sitemap");
  const routes = await sitemap();
  expect(routes.some((route) => route.url === "https://dcbuilder.dev/newsletters")).toBe(true);
  mock.restore();
});
