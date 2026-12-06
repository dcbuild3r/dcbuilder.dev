import { respondWithSiteRss } from "@/lib/rss-site-feeds";

export function GET() {
  return respondWithSiteRss("about");
}
