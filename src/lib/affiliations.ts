import { db, affiliations } from "@/db";
import { cachePublicData } from "@/lib/public-cache";

export async function getAffiliationsFromDB() {
  return db.select().from(affiliations);
}

export const getPublicAffiliations = cachePublicData(
  ["affiliations"],
  getAffiliationsFromDB,
  ["affiliations"],
);

export function getAffiliationLogo(title: string, logo: string | null) {
  return title.toLowerCase() === "devpill.me" ? "/logos/devpill-light.png" : logo;
}
