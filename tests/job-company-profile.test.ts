import { expect, test } from "bun:test";
import profiles from "@/data/job-companies.json";
import { getCompanyProfile, withCompanyProfile } from "@/lib/job-company-profile";
import { companyJobsMetadata, jobMetadata } from "@/lib/listing-metadata";

test("each employer has a short one-liner, official links and matching social descriptions", () => {
	const names = Object.keys(profiles);
	expect(new Set(names.map((name) => name.toLowerCase())).size).toBe(names.length);
	for (const [name, profile] of Object.entries(profiles)) {
		expect(profile.description.startsWith(name + " ")).toBe(true);
		expect(profile.description.length).toBeLessThanOrEqual(120);
		expect(profile.description).not.toMatch(/[\r\n]/);
		expect(new URL(profile.website).protocol).toBe("https:");
		expect(new URL(profile.careers).protocol).toBe("https:");
		if ("x" in profile) expect(profile.x).toMatch(/^https:\/\/x\.com\/\w+$/);
		if ("github" in profile) expect(profile.github).toMatch(/^https:\/\/github\.com\/[\w-]+$/);

		const company = companyJobsMetadata({ name, roles: "2 open roles", titles: ["Engineer", "Designer"] });
		const job = jobMetadata({ id: "1", title: "Engineer", company: name, description: "# About the role" });
		for (const meta of [company, job]) {
			expect(meta.openGraph?.description?.startsWith(profile.description)).toBe(true);
			expect(meta.twitter?.description).toBe(meta.openGraph?.description);
			expect(meta.description).toBe(meta.openGraph?.description);
		}
		expect(company.description).toContain("2 open roles");
		expect(job.description).toContain("Engineer");
	}
});

test("profile links fill gaps without overwriting entered links or role text", () => {
	const job = {
		company: "Lucid Computing", description: "Design a data center.",
		companyWebsite: null, companyGithub: null, companyX: "https://x.com/CustomHandle",
	};
	const profile = profiles["Lucid Computing"];
	expect(withCompanyProfile(job)).toMatchObject({
		companyDescription: profile.description, companyCareers: profile.careers,
		companyWebsite: profile.website, companyGithub: profile.github,
		companyX: job.companyX, description: job.description,
	});
	expect(getCompanyProfile(" lucid COMPUTING ")).toEqual(profile);
	expect(getCompanyProfile("Inco")).not.toEqual(getCompanyProfile("Inco AI"));
});

test("unlisted employers keep their original role summary and generic company preview", () => {
	const job = { id: "example", title: "Designer", company: "Example", description: "Design interfaces." };
	expect(jobMetadata(job).openGraph?.description).toBe(job.description);
	expect(companyJobsMetadata({ name: "Example", roles: "1 open role", titles: ["Designer"] }).description)
		.toContain("Designer");
	expect(getCompanyProfile("constructor")).toBeUndefined();
});
