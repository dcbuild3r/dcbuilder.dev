import { cache } from "react";
import { getPublicCandidateById, getPublicCandidatesFromDB } from "@/lib/data";
import { withDataFallback } from "@/lib/resilient-data";

export type CandidateOpenGraphData = {
	id: string;
	name: string;
	title: string | null;
	summary: string | null;
	skills: string[];
	image: string | null;
	location?: string | null;
	experience?: string | null;
	availability?: string | null;
	createdAt: string | Date | null;
};

const candidateOpenGraphFallbacks: Record<string, CandidateOpenGraphData> = {
	"atakan-yavuzarslan": {
		id: "atakan-yavuzarslan",
		name: "Atakan Yavuzarslan",
		title: "Web3 & AI Partnerships / BD Director",
		summary:
			"Partnerships and business development leader working across Web3, AI agents, and the Turkish crypto ecosystem.",
		skills: ["Web3", "DeFi", "AI Agents", "Agent Security", "x402"],
		image:
			"https://pub-a22f31a467534add843b6cf22cf4f443.r2.dev/candidates/images/695070cb-069a-46f0-aa0d-d34c94cb50bd.png",
		createdAt: new Date("2026-09-06T14:11:23.911Z"),
	},
};

export const getCandidateOpenGraphData = cache(async (id: string): Promise<CandidateOpenGraphData | null> => {
	// Distinguish a missing record (null) from a failed lookup (undefined).
	const row = await withDataFallback(
		`candidate-opengraph.${id}`,
		getPublicCandidateById(id).then((candidate) => candidate ?? null),
		undefined,
	);
	if (row !== undefined) return row && { ...row, skills: row.skills ?? [] };

	// The directory can still have a successful cached read during a cold start or outage.
	const candidates = await withDataFallback("candidates.og-list", getPublicCandidatesFromDB(), [], { timeoutMs: 750 });
	const candidate = candidates.find((item) => item.id === id && item.visibility === "public");
	if (!candidate) return Object.hasOwn(candidateOpenGraphFallbacks, id) ? candidateOpenGraphFallbacks[id] : null;

	// Directory filters supply defaults for missing experience and availability.
	// Neither is safe to advertise without the original record.
	return {
		id: candidate.id,
		name: candidate.name,
		title: candidate.title,
		summary: candidate.bio,
		skills: candidate.skills,
		image: candidate.profileImage ?? null,
		location: candidate.location,
		createdAt: candidate.createdAt ?? null,
	};
});
