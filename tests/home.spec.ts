import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("reveals Kaneki on the eleventh click and resets when dismissed", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/dcbuilder.eth/);
    const name = page.getByRole("button", { name: "dcbuilder.eth", exact: true });
    const dialog = page.getByRole("dialog", { name: "Kaneki Easter egg" });
    const artwork = page.getByAltText("Ken Kaneki");
    await expect(artwork).toHaveCount(0);
    await expect(page.locator(".home-gpu-field")).toBeAttached();
    await expect(page.locator("canvas.home-gpu-canvas")).toBeAttached();

    await name.focus();
    for (let click = 0; click < 10; click += 1) {
      await name.click();
      await expect(artwork).toHaveCount(0);
    }

    await name.click();
    await expect(dialog).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
    await expect(artwork).toHaveAttribute("data-ready", "true");
    await expect(artwork).toHaveCSS("animation-name", "kaneki-appear");
    await expect(dialog.getByRole("button", { name: "Close Kaneki Easter egg" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
    await expect(artwork).toHaveCount(0);
    await expect(name).toBeFocused();
    await name.press("Enter");
    await expect(dialog).toBeHidden();
  });

  test.describe("mobile with reduced motion", () => {
    test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });

    test("reveals Kaneki on tap without motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const name = page.getByRole("button", { name: "dcbuilder.eth", exact: true });
      const dialog = page.getByRole("dialog", { name: "Kaneki Easter egg" });

      for (let tap = 0; tap < 11; tap += 1) {
        await name.tap();
      }

      const artwork = dialog.getByRole("img", { name: "Ken Kaneki" });
      await expect(artwork).toHaveAttribute("data-ready", "true");
      await expect(artwork).toHaveCSS("animation-name", "none");
      await expect(artwork).toBeInViewport({ ratio: 1 });
      await dialog.getByRole("button", { name: "Close Kaneki Easter egg" }).tap();
      await expect(dialog).toBeHidden();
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
