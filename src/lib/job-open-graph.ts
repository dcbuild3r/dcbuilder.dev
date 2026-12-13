import { cache } from "react";
import { getPublicJobById, getPublicJobsFromDB } from "@/lib/data";
import { withDataFallback } from "@/lib/resilient-data";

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
