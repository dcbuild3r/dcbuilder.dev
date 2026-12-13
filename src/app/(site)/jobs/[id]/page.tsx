import { redirect } from "next/navigation";
import { getJobOpenGraphData } from "@/lib/job-open-graph";
import { jobMetadata } from "@/lib/listing-metadata";

interface Props {
	params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
	const { id } = await params;
	const job = await getJobOpenGraphData(id);

	if (!job) {
		return { title: "Job Not Found" };
	}

	return jobMetadata(job);
}

export default async function JobPage({ params }: Props) {
	const { id } = await params;
	const job = await getJobOpenGraphData(id);

	if (!job) {
		redirect("/jobs");
	}

	// Redirect to jobs page with the job modal open
	redirect(`/jobs?job=${job.id}`);
}
