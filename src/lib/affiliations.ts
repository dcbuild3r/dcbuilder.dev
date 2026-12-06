import { db, affiliations } from "@/db";
import { cachePublicData } from "@/lib/public-cache";

export const getPublicAffiliations = cachePublicData(
  ["affiliations"],
  async () => db.select().from(affiliations),
  ["affiliations"],
);

export function getAffiliationLogo(title: string, logo: string | null) {
  return title.toLowerCase() === "devpill.me" ? "/logos/devpill-light.png" : logo;
}
