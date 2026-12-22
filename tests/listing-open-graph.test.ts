import { afterAll, expect, mock, spyOn, test } from "bun:test";

const candidate = {
	id: "alice", visibility: "public", name: "Alice", title: "Protocol Engineer",
	bio: "Builder", profileImage: "/alice.jpg", skills: [], experience: "3-5", availability: "looking",
};
const job = {
	id: "engineer", title: "Engineer", company: { name: "Acme", logo: "/logo.png" },
};
const byId = mock(async (id: string) => {
	if (id === "removed") return undefined;
	throw new Error("database unavailable");
});
const candidates = mock(async () => [candidate, { ...candidate, id: "hidden", visibility: "anonymous" }]);
const jobs = mock(async () => [job]);
mock.module("@/lib/data", () => ({
	getPublicCandidateById: byId,
	getPublicCandidatesFromDB: candidates,
	getPublicJobById: byId,
	getPublicJobsFromDB: jobs,
}));
const { getCandidateOpenGraphData } = await import("@/lib/candidate-open-graph");
const { getCompanyJobsPreview, getJobOpenGraphData } = await import("@/lib/job-open-graph");
const log = spyOn(console, "error").mockImplementation(() => {});

afterAll(() => {
	log.mockRestore();
	mock.restore();
});

test("company preview counts only matching listings and uses the first available logo", async () => {
	jobs.mockResolvedValueOnce([
		{ id: "designer", title: "Designer", company: { name: "Acme", logo: "" } },
		{ id: "other", title: "Developer", company: { name: "Acme Labs", logo: "/other.png" } },
		job,
	]);
	expect(await getCompanyJobsPreview("Acme")).toEqual({
		name: "Acme", logoUrl: "/logo.png", roles: "2 open roles", titles: ["Designer", "Engineer"],
	});
});

test("recovers the public portrait and company logo from cached directories on lookup failure", async () => {
	const recovered = await getCandidateOpenGraphData("alice");
	expect(recovered).toMatchObject({
		name: "Alice", title: "Protocol Engineer", summary: "Builder", image: "/alice.jpg",
	});
	expect(recovered?.experience).toBeUndefined();
	expect(recovered?.availability).toBeUndefined();
	expect(await getJobOpenGraphData("engineer")).toMatchObject({
		title: "Engineer", company: "Acme", companyLogo: "/logo.png",
	});
	expect(await getCandidateOpenGraphData("hidden")).toBeNull();
});

test("a confirmed removal never reads stale directory data", async () => {
	candidates.mockClear();
	jobs.mockClear();
	expect(await getCandidateOpenGraphData("removed")).toBeNull();
	expect(await getJobOpenGraphData("removed")).toBeNull();
	expect(candidates).not.toHaveBeenCalled();
	expect(jobs).not.toHaveBeenCalled();
});
