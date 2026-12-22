import profiles from "@/data/job-companies.json";

type CompanyProfile = {
	description: string;
	website: string;
	careers?: string;
	x?: string;
	github?: string;
};

const byName = new Map<string, CompanyProfile>(
	Object.entries(profiles).map(([name, profile]) => [name.toLowerCase(), profile]),
);

export function getCompanyProfile(name: string) {
	return byName.get(name.trim().toLowerCase());
}

// Keep editorial copy at company level, independent of individual job descriptions.
export function withCompanyProfile<T extends {
	company: string;
	companyWebsite: string | null;
	companyX: string | null;
	companyGithub: string | null;
}>(job: T) {
	const profile = getCompanyProfile(job.company);
	return {
		...job,
		companyDescription: profile?.description ?? null,
		companyCareers: profile?.careers ?? null,
		companyWebsite: job.companyWebsite || profile?.website || null,
		companyX: job.companyX || profile?.x || null,
		companyGithub: job.companyGithub || profile?.github || null,
	};
}
