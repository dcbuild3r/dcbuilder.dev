import { cache } from "react";
import { getPublicJobById, getPublicJobsFromDB } from "@/lib/data";
import { withDataFallback } from "@/lib/resilient-data";

// Share the directory read between the board and its metadata for this request.
export const getJobsForBoard = cache(() =>
	withDataFallback("jobs.list", getPublicJobsFromDB(), null),
);

export async function getCompanyJobsPreview(company: string) {
	const jobs = await getJobsForBoard();
	const matches = jobs?.filter((job) => job.company.name === company);
	if (!matches?.length) return null;

	return {
		name: matches[0].company.name,
		logoUrl: matches.find((job) => job.company.logo)?.company.logo,
		roles: matches.length === 1 ? "1 open role" : `${matches.length} open roles`,
		titles: [...new Set(matches.map((job) => job.title))].slice(0, 2),
	};
}

export const getJobOpenGraphData = cache(async (id: string) => {
	// Never resurrect a missing listing from a stale directory. Only recover on failure.
	const row = await withDataFallback(
		"jobs.og",
		getPublicJobById(id).then((job) => job ?? null),
		undefined,
	);
	if (row !== undefined) return row;

	const jobs = await withDataFallback("jobs.og-list", getPublicJobsFromDB(), [], { timeoutMs: 750 });
	const job = jobs.find((item) => item.id === id);
	if (!job) return null;

	return {
		id: job.id,
		title: job.title,
		company: job.company.name,
		companyLogo: job.company.logo,
		category: job.company.category,
		description: job.description ?? null,
		location: job.location,
		remote: job.remote ? "Remote" : null,
		salary: job.salary,
	};
});
