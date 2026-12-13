import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("reveals Kaneki on the eleventh click and reverses the reveal on dismissal", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page).toHaveTitle(/dcbuilder.eth/);
    const name = page.getByRole("button", { name: "dcbuilder.eth", exact: true });
    const artwork = page.getByAltText("Ken Kaneki");
    const intro = page.locator(".home-hero-panel");
    const initialIntro = (await intro.boundingBox())!;
    await expect(artwork).toHaveCount(0);
    await expect(page.locator(".home-gpu-field")).toBeAttached();
    await expect(page.locator("canvas.home-gpu-canvas")).toBeAttached();

    await name.focus();
    for (let click = 0; click < 10; click += 1) {
      await name.click();
      await expect(artwork).toHaveCount(0);
    }

    await name.click();
    await expect(name).toHaveAttribute("aria-expanded", "true");
    await expect(artwork).toBeVisible();
    const animatedArtwork = page.locator(".kaneki-artwork-motion");
    await expect(animatedArtwork).toHaveCSS("animation-name", "kaneki-move-right");
    await expect.poll(async () => {
      const currentIntro = (await intro.boundingBox())!;
      const currentArtwork = (await artwork.boundingBox())!;
      return currentIntro.x < initialIntro.x - 100
        && currentArtwork.x >= currentIntro.x + currentIntro.width;
    }).toBe(true);
    await expect(page.getByRole("link", { name: "Read the blog" })).toBeInViewport();

    await animatedArtwork.evaluate((element) => Promise.all(element.getAnimations().map(({ finished }) => finished)));
    await page.keyboard.press("Escape");
    for (const item of [animatedArtwork, intro]) {
      expect(await item.evaluate(async (element) => {
        const animation = element.getAnimations()[0];
        await animation.ready;
        return animation.playbackRate;
      })).toBe(-1);
    }
    await expect(artwork).toHaveCount(0);
    expect((await intro.boundingBox())!.x).toBeCloseTo(initialIntro.x);
    await expect(name).toBeFocused();
    await name.press("Enter");
    await expect(name).toHaveAttribute("aria-expanded", "false");
  });

  test("can reverse the reveal before it finishes", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const name = page.getByRole("button", { name: "dcbuilder.eth", exact: true });

    for (let click = 0; click < 11; click += 1) {
      await name.press("Enter");
    }

    const motion = page.locator('.kaneki-artwork-motion[data-ready="true"]');
    await motion.evaluate((element) => {
      const animation = element.getAnimations()[0];
      animation.pause();
      animation.currentTime = 500;
    });
    await name.press("Escape");
    const playback = await motion.evaluate(async (element) => {
      const animation = element.getAnimations()[0];
      await animation.ready;
      return { rate: animation.playbackRate, time: animation.currentTime };
    });
    expect(playback.rate).toBe(-1);
    expect(playback.time).toBeLessThanOrEqual(500);
    const blog = page.getByRole("link", { name: "Read the blog" });
    await blog.focus();
    await expect(motion).toHaveCount(0);
    await expect(blog).toBeFocused();
  });

  test("shows the close icon after a sustained hover and hides it before the exit finishes", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const name = page.getByRole("button", { name: "dcbuilder.eth", exact: true });
    const artwork = page.getByAltText("Ken Kaneki");
    const close = page.getByRole("button", { name: "Close Kaneki Easter egg", includeHidden: true });
    for (let click = 0; click < 11; click += 1) {
      await name.click();
    }

    await expect(artwork).toBeVisible();
    await page.mouse.move(0, 0);
    const motion = page.locator(".kaneki-artwork-motion");
    await motion.evaluate((element) => Promise.all(element.getAnimations().map(({ finished }) => finished)));
    await expect(close).toBeHidden();
    await artwork.hover();
    await page.waitForTimeout(1100);
    await expect(close).toBeHidden();

    await page.mouse.move(0, 0);
    await artwork.hover();
    await page.waitForTimeout(1100);
    await expect(close).toBeHidden();
    await expect(close).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(close).toBeHidden();
    await artwork.hover();
    await expect(close).toBeVisible();
    await close.click();
    await expect(close).toHaveCount(0);
    expect(await motion.evaluate(async (element) => {
      const animation = element.getAnimations()[0];
      await animation.ready;
      return animation.playbackRate;
    })).toBe(-1);
    await expect(artwork).toHaveCount(0);
    await expect(name).toBeFocused();
  });

  test.describe("mobile with reduced motion", () => {
    test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });

    test("reveals Kaneki on tap without motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const name = page.getByRole("button", { name: "dcbuilder.eth", exact: true });
      const artwork = page.getByRole("img", { name: "Ken Kaneki" });

      for (let tap = 0; tap < 11; tap += 1) {
        await name.tap();
      }

      await expect(name).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator(".kaneki-artwork-motion")).toHaveCSS("animation-name", "none");
      await expect(artwork).toBeInViewport({ ratio: 1 });
      const close = page.getByRole("button", { name: "Close Kaneki Easter egg" });
      await expect(close).toHaveText("Hide Kaneki");
      await expect(close.locator("svg")).toBeHidden();
      await close.tap();
      await expect(artwork).toHaveCount(0);
      await expect(name).toBeInViewport();
    });
  });

  test("publishes installable app metadata and an iOS touch icon", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
      "href",
      "/manifest.webmanifest",
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      /apple-icon\.png/,
    );
  });

  test("should render content sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Research", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Engineering", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Angel Investing", exact: true })).toBeVisible();
  });

  test("keeps the introduction readable on narrow screens", async ({ page }) => {
    await page.goto("/");
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => document.fonts.ready);
      const panel = page.locator(".home-hero-panel");
      await expect(panel).toBeVisible();
      expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
      const blog = await page.getByRole("link", { name: "Read the blog" }).boundingBox();
      const portfolio = await panel.getByRole("link", { name: "View portfolio" }).boundingBox();
      expect(blog!.height).toBeGreaterThanOrEqual(44);
      expect(portfolio!.height).toBeGreaterThanOrEqual(44);
      expect(blog!.y).toBeCloseTo(portfolio!.y);
      expect(blog!.x + blog!.width).toBeLessThan(portfolio!.x);
      expect(await panel.locator("a").evaluateAll((links) =>
        links.every((link) => link.scrollWidth <= link.clientWidth)
      )).toBe(true);
    }
  });

  test("mobile navigation covers the page with an opaque surface", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.getByRole("button", { name: "Open menu" }).click();

    const menu = page.getByRole("dialog", { name: "Navigation menu" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(menu).toHaveCSS("height", "844px");
    await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  });

  test("should render investment container", async ({ page }) => {
    await page.goto("/portfolio");
    // Check for the main container or controls which should always be present
    await expect(page.getByRole("combobox", { name: "Sort" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Show" })).toBeVisible();
  });

  test("should render list items", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Ethereum")).toBeVisible();
    await expect(page.getByText("Rust")).toBeVisible();
    await expect(page.getByText("Solidity")).toBeVisible();
  });

  test("should navigate to portfolio", async ({ page }) => {
    // Force desktop viewport to ensure menu is visible
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await page.getByRole("link", { name: "Portfolio" }).first().click();
    await expect(page).toHaveURL(/.*\/portfolio/);
  });
});
