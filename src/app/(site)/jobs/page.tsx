import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cachePublicData } from "@/lib/public-cache";
import { withDataFallback } from "@/lib/resilient-data";
import { JobsGrid } from "@/components/JobsGrid";
import { getJobRolesWithFallback, getJobTagsWithFallback } from "@/lib/data";
import { JobsHelpText } from "@/components/jobs/JobsHelpText";
import { PageHeader } from "@/components/ui/PageHeader";
import { JOBS_PAGE } from "@/data/page-content";
import { pageMetadata } from "@/lib/seo";
import { getCompanyJobsPreview, getJobOpenGraphData, getJobsForBoard } from "@/lib/job-open-graph";
import { companyJobsMetadata, jobMetadata } from "@/lib/listing-metadata";

// Force dynamic rendering since we need database access
export const dynamic = "force-dynamic";

interface Props {
	searchParams: Promise<{ job?: string; company?: string | string[] }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
	const { job: jobId, company } = await searchParams;

	if (jobId) {
		const job = await getJobOpenGraphData(jobId);
		if (job) {
			return jobMetadata(job);
		}
	}

	if (typeof company === "string" && company && company !== "all") {
		const preview = await getCompanyJobsPreview(company);
		if (preview) return companyJobsMetadata(preview);
	}

	return pageMetadata({
		title: "Jobs",
		description: "Job opportunities at companies in my network",
		path: "/jobs",
	});
}

function JobsGridFallback() {
	return (
		<div className="space-y-4">
			{[...Array(5)].map((_, i) => (
				<div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-2" />
			))}
		</div>
	);
}

async function getTagsAndRoles() {
	const [tags, roles] = await Promise.all([
		getJobTagsWithFallback(),
		getJobRolesWithFallback(),
	]);
	return { tags, roles };
}

const getPublicJobTaxonomy = cachePublicData(["job-taxonomy"], getTagsAndRoles, ["jobs"]);

export default async function Jobs() {
	const [jobs, { tags, roles }] = await Promise.all([
		getJobsForBoard(),
		withDataFallback("jobs.taxonomy", getPublicJobTaxonomy(), { tags: [], roles: [] }),
	]);

	return (
		<div className="mx-auto max-w-[1200px] px-6 pb-24 pt-[72px]">
			<PageHeader
				eyebrow={jobs ? `Jobs board · ${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}` : "Jobs board"}
				title="Work with teams I believe in."
				lede={JOBS_PAGE.description}
				aside={
					<div className="flex flex-col items-start gap-3">
						{jobs && <p className="flex items-baseline gap-3">
							<span className="text-[clamp(3.5rem,7vw,5.5rem)] font-bold leading-[0.9] tracking-[-0.06em] text-ink">{jobs.length}</span>
							<span className="text-lg font-medium text-body">open {jobs.length === 1 ? "role" : "roles"}</span>
						</p>}
						<JobsHelpText />
					</div>
				}
			/>
			{jobs === null ? (
				<div role="alert" className="space-y-3 text-center text-muted">
					<p>Jobs are temporarily unavailable.</p>
					<Link href="/jobs?retry=1" className="inline-block text-accent underline">Try again</Link>
				</div>
			) : (
				<Suspense fallback={<JobsGridFallback />}>
					<JobsGrid jobs={jobs} tagDefinitions={tags} roleDefinitions={roles} />
				</Suspense>
			)}
		</div>
	);
}
