import { test, expect } from "@playwright/test";
import { load } from "cheerio";
import { SITE_URL } from "../src/lib/site";

test("homepage exposes its social card to crawlers", async ({ request }) => {
	const response = await request.get("/", { headers: { "User-Agent": "Twitterbot/1.0" } });
	expect(response.ok()).toBe(true);
	const html = load(await response.text());
	const imageUrl = `${SITE_URL}/opengraph-image`;

	expect(html('head meta[property="og:image"]').attr("content")).toBe(imageUrl);
	expect(html('head meta[name="twitter:image"]').attr("content")).toBe(imageUrl);

	const image = await request.get(new URL(imageUrl).pathname);
	expect(image.ok()).toBe(true);
	expect(image.headers()["content-type"]).toBe("image/png");
});

for (const { path, title, imagePath, agent, description } of [
	{
		path: "/candidates?candidate=test-candidate-1",
		title: "Alice Test | Senior Protocol Engineer",
		imagePath: "/candidates/test-candidate-1/opengraph-image",
		agent: "TelegramBot (like TwitterBot)",
	},
	{
		path: "/jobs?job=test-job-1",
		title: "Senior Software Engineer at Test Company Alpha",
		imagePath: "/jobs/test-job-1/opengraph-image",
		agent: "TelegramBot/1.0",
	},
	{
		path: "/jobs?company=Test+Company+Alpha",
		title: "Jobs at Test Company Alpha",
		description: "Explore jobs at Test Company Alpha and apply for the Senior Software Engineer role.",
		imagePath: "/jobs/companies/Test%20Company%20Alpha/opengraph-image",
		agent: "TelegramBot/1.0",
	},
]) {
	test(`listing preview for ${path} is in the initial head`, async ({ request }) => {
		const response = await request.get(path, { headers: { "User-Agent": agent } });
		expect(response.ok()).toBe(true);
		const head = load((await response.text()).split("</head>")[0]);
		expect(head('meta[property="og:url"]').attr("content")).toBe(SITE_URL + path);
		for (const [attribute, prefix] of [["property", "og"], ["name", "twitter"]]) {
			const content = (key: string) => head(`meta[${attribute}="${prefix}:${key}"]`).attr("content");
			expect(content("title")).toBe(title);
			if (description) expect(content("description")).toBe(description);
			expect(content("image")).toBe(SITE_URL + imagePath);
			expect(content("image:alt")).toBe(title);
		}
		expect(head('meta[property="og:image:width"]').attr("content")).toBe("1200");
		expect(head('meta[property="og:image:height"]').attr("content")).toBe("630");
		const image = await request.get(imagePath);
		expect(image.ok()).toBe(true);
		expect(image.headers()["content-type"]).toBe("image/png");
		const png = await image.body();
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
	});
}

test("company filters preserve generic and individual job previews", async ({ request }) => {
	for (const [query, title] of [
		["company=Unknown", "Jobs"],
		["company=Test+Company+Alpha&company=Test+Company+Beta", "Jobs"],
		["company=Test+Company+Alpha&job=test-job-1", "Senior Software Engineer at Test Company Alpha"],
	]) {
		const response = await request.get(`/jobs?${query}`, { headers: { "User-Agent": "Twitterbot/1.0" } });
		const head = load((await response.text()).split("</head>")[0]);
		expect(head('meta[property="og:title"]').attr("content")).toBe(title);
	}
});

test("home page loads and nav is visible", async ({ page }) => {
	await page.goto("/");
	await expect(page.getByRole("link", { name: "dcbuilder.eth" })).toBeVisible();
	await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Jobs" })).toBeVisible();
});

test("jobs page renders filters", async ({ page }) => {
	await page.goto("/jobs");
	await expect(page.getByRole("heading", { name: "Work with teams I believe in." })).toBeVisible();
	await expect(page.getByLabel("Affiliation", { exact: true })).toBeVisible();
	await expect(page.getByLabel("Company", { exact: true })).toBeVisible();
	await expect(page.getByLabel("Location", { exact: true })).toBeVisible();
	await expect(page.getByPlaceholder("Search jobs...")).toBeVisible();
});

test("candidates page renders correctly", async ({ page }) => {
	await page.goto("/candidates");
	await expect(page.getByRole("heading", { name: "Candidates", level: 1 })).toBeVisible();
	const grid = page.locator('[data-testid="candidates-grid"]');
	await expect(grid).toHaveAttribute("data-hydrated", "true");

	// Check for candidate cards - if they exist, test the modal
	const openButtons = page.getByRole("button", { name: "View profile" });
	const buttonCount = await openButtons.count();

	if (buttonCount > 0) {
		await openButtons.first().click();
		await page.waitForFunction(() => document.body.style.overflow === "hidden");
		await expect(page.locator('[role="dialog"]')).toBeVisible();
		await expect(page.locator('button[aria-label="Close profile"]')).toBeVisible();
	} else {
		// Empty state - verify the grid still renders
		await expect(grid).toBeVisible();
	}
});
