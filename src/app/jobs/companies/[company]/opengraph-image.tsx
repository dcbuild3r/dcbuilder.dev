import { getCompanyJobsPreview } from "@/lib/job-open-graph";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Company jobs";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 60;

export default async function Image({ params }: { params: Promise<{ company: string }> }) {
	const { company } = await params;
	const preview = await getCompanyJobsPreview(company);
	if (!preview) return renderOg({ kind: "section", title: "Open roles" });
	return renderOg({ kind: "company", ...preview });
}
