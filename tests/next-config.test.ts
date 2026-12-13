import { describe, expect, test } from "bun:test";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import nextConfig from "../next.config";

describe("next image config", () => {
  test("allows the news grid image quality", () => {
    const imageConfig = nextConfig.images;

    expect(imageConfig).toBeDefined();
    expect(Array.isArray(imageConfig?.qualities)).toBe(true);
    expect(imageConfig?.qualities).toContain(90);
  });

  test("allows curated link source images from Substack CDN", () => {
    const imageConfig = nextConfig.images;

    expect(imageConfig).toBeDefined();
    expect(Array.isArray(imageConfig?.remotePatterns)).toBe(true);
    expect(imageConfig?.remotePatterns).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          protocol: "https",
          hostname: "substackcdn.com",
        }),
      ]),
    );
  });

  test("does not let the CDN cache transient blog responses", async () => {
    const headerRules = await nextConfig.headers?.();
    const blogRule = headerRules?.find((rule) => rule.source === "/blog");

    expect(blogRule?.headers).toEqual(
      expect.arrayContaining([
        { key: "Cache-Control", value: "private, no-store" },
        { key: "Vercel-CDN-Cache-Control", value: "no-store" },
      ]),
    );
  });
});

describe("production response hardening", () => {
  test("disables the framework signature and applies baseline security headers", async () => {
    expect(nextConfig.poweredByHeader).toBe(false);

    const rules = await nextConfig.headers?.();
    const globalRule = rules?.find((rule) => rule.source === "/:path*");
    expect(globalRule?.headers).toContainEqual({
      key: "Content-Security-Policy",
      value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
    });
    const headerNames = globalRule?.headers.map((header) => header.key);

    expect(headerNames).toEqual(
      expect.arrayContaining([
        "X-Content-Type-Options",
        "X-Frame-Options",
        "Referrer-Policy",
        "Permissions-Policy",
      ]),
    );
  });

  test.each(["/", "/blog", "/admin"])("restricts embedding and base URLs on %s", async (path) => {
    const { headers } = await unstable_getResponseFromNextConfig({
      url: `https://dcbuilder.dev${path}`,
      nextConfig,
    });
    const policy = headers.get("Content-Security-Policy")?.split(";").map((part) => part.trim());
    expect(policy).toEqual(expect.arrayContaining(["base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'"]));
  });

  test("does not cache homepage and news outage responses at the CDN", async () => {
    const rules = await nextConfig.headers?.();
    for (const source of ["/", "/news"]) {
      const rule = rules?.find((entry) => entry.source === source);
      expect(rule?.headers).toContainEqual({ key: "Vercel-CDN-Cache-Control", value: "no-store" });
    }
  });

  test("does not cache portfolio data failures", async () => {
    for (const pathname of ["/portfolio", "/portfolio/example"]) {
      const { headers } = await unstable_getResponseFromNextConfig({
        url: `https://dcbuilder.dev${pathname}`,
        nextConfig,
      });
      expect(headers.get("Cache-Control")).toBe("private, no-store");
      expect(headers.get("Vercel-CDN-Cache-Control")).toBe("no-store");
    }
  });

  test.each([
    "/jobs?job=example",
    "/jobs/example",
    "/candidates?candidate=example",
    "/candidates/example",
  ])("keeps browser HTML out of the crawler cache for %s", async (path) => {
    const { headers } = await unstable_getResponseFromNextConfig({
      url: `https://dcbuilder.dev${path}`,
      nextConfig,
    });

    expect(headers.get("Cache-Control")).toBe("private, no-store");
    expect(headers.get("Vercel-CDN-Cache-Control")).toBe("no-store");
  });

  test.each(["news", "jobs", "candidates", "about", "blog", "projects", "portfolio"])("leaves %s RSS caching to the route handler", async (section) => {
    const { headers } = await unstable_getResponseFromNextConfig({
      url: `https://dcbuilder.dev/${section}/rss.xml`,
      nextConfig,
    });
    expect(headers.get("Cache-Control")).toBeNull();
    expect(headers.get("Vercel-CDN-Cache-Control")).toBeNull();
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});
