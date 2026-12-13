import type { Metadata } from "next";
import { OG_CONTENT_TYPE, OG_SIZE, SITE_URL } from "@/lib/site";
import { pageMetadata, summarize } from "@/lib/seo";

function listingMetadata(kind: "candidate" | "job", id: string, title: string, description: string): Metadata {
	const slug = encodeURIComponent(id);
	const section = `/${kind}s`;
	const meta = pageMetadata({ title, description: summarize(description), path: `${section}?${kind}=${slug}` });
	const image = { url: `${SITE_URL}${section}/${slug}/opengraph-image`, alt: title };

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
	return listingMetadata("candidate", candidate.id, title, candidate.summary || title);
}

export function jobMetadata(job: {
	id: string;
	title: string;
	company: string;
	description: string | null;
}) {
	const title = `${job.title} at ${job.company}`;
	return listingMetadata("job", job.id, title, job.description || title);
}
