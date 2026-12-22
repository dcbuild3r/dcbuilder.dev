import type { Metadata } from "next";
import { OG_CONTENT_TYPE, OG_SIZE, SITE_URL } from "@/lib/site";
import { pageMetadata, summarize } from "@/lib/seo";
import { getCompanyProfile } from "@/lib/job-company-profile";

function listingMetadata(path: string, imagePath: string, title: string, description: string): Metadata {
	const meta = pageMetadata({ title, description: summarize(description), path });
	const image = { url: `${SITE_URL}${imagePath}/opengraph-image`, alt: title };

	return {
		...meta,
		openGraph: { ...meta.openGraph, images: [{ ...image, ...OG_SIZE, type: OG_CONTENT_TYPE }] },
		twitter: { ...meta.twitter, images: [image] },
	};
}

export function candidateMetadata(candidate: {
	id: string;
	name: string;
	title: string | null;
	summary: string | null;
}) {
	const title = `${candidate.name} | ${candidate.title?.trim() || "Candidates"}`;
	const slug = encodeURIComponent(candidate.id);
	return listingMetadata(`/candidates?candidate=${slug}`, `/candidates/${slug}`, title, candidate.summary || title);
}

export function jobMetadata(job: {
	id: string;
	title: string;
	company: string;
	description: string | null;
}) {
	const title = `${job.title} at ${job.company}`;
	const slug = encodeURIComponent(job.id);
	const profile = getCompanyProfile(job.company);
	const description = profile ? `${profile.description} Apply for the ${job.title} role.` : job.description || title;
	return listingMetadata(`/jobs?job=${slug}`, `/jobs/${slug}`, title, description);
}

export function companyJobsMetadata({ name, roles, titles }: { name: string; roles: string; titles: string[] }) {
	const profile = getCompanyProfile(name);
	const description = profile
		? `${profile.description} Explore ${roles}.`
		: titles.length === 1
			? `Explore jobs at ${name} and apply for the ${titles[0]} role.`
			: `Explore ${roles} at ${name}, including ${titles.join(" and ")}.`;
	return listingMetadata(
		`/jobs?${new URLSearchParams({ company: name })}`,
		`/jobs/companies/${encodeURIComponent(name)}`,
		`Jobs at ${name}`,
		description,
	);
}
