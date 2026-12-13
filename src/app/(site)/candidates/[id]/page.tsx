import { redirect } from "next/navigation";
import { getCandidateOpenGraphData } from "@/lib/candidate-open-graph";
import { candidateMetadata } from "@/lib/listing-metadata";

interface Props {
	params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
	const { id } = await params;
	const candidate = await getCandidateOpenGraphData(id);

	if (!candidate) {
		return { title: "Candidate Not Found" };
	}

	return candidateMetadata(candidate);
}

export default async function CandidatePage({ params }: Props) {
	const { id } = await params;
	const candidate = await getCandidateOpenGraphData(id);

	if (!candidate) {
		redirect("/candidates");
	}

	// Redirect to candidates page with the candidate modal open
	redirect(`/candidates?candidate=${candidate.id}`);
}
