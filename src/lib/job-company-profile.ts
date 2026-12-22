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

// The admin editor round-trips the GET response. Preserve the stored, editable links.
export function withCompanyProfile<T extends { company: string }>(job: T) {
	const profile = getCompanyProfile(job.company);
	return {
		...job,
		companyDescription: profile?.description ?? null,
		companyCareers: profile?.careers ?? null,
	};
}
