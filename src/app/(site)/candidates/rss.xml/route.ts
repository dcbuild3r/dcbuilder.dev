import { respondWithRss } from "@/lib/rss-response";

export function GET() {
  return respondWithRss("candidates");
}
