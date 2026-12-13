import { getJobOpenGraphData } from "@/lib/job-open-graph";
import { getJobCompanyLogo } from "@/lib/job-company-branding";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Job";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const job = await getJobOpenGraphData(id);
	const company = job?.company ?? "";

	return renderOg({
		kind: "job",
		title: job?.title || "Job Opening",
		company,
		logoUrl: getJobCompanyLogo(company, job?.companyLogo),
		meta: [...new Set([job?.location, job?.remote, job?.salary].filter((v): v is string => !!v))],
		affiliation: job?.category === "portfolio" ? "Portfolio" : "Network",
	});
}
