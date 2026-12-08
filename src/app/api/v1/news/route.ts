import { Buffer } from "node:buffer";
import { NextRequest } from "next/server";
import { announcements } from "@/db";
import { parsePaginationParams } from "@/services/auth";
import { countNewsItems, listAnnouncementsCompat, listCuratedLinksCompat } from "@/lib/editorial-read-compat";
import { compareNewsByDateAndRelevance } from "@/lib/news-sorting";
import { sql } from "drizzle-orm";

// GET /api/v1/news - Get all news (curated links + announcements) combined
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const { limit, offset } = parsePaginationParams(searchParams, { limit: 50, maxLimit: 200 });

  try {
    const announcementWhereClause = sql`lower(${announcements.company}) = 'dcbuilder'`;
    const counts = await countNewsItems(announcementWhereClause);
    const meta = { total: counts.curatedCount + counts.announcementsCount, ...counts };
    if (offset >= meta.total) {
      return Response.json({ data: [], meta });
    }

    // Each source window and the merge must use the same timestamp precision and tie breakers.
    const [curated, announce] = await Promise.all([
      listCuratedLinksCompat({ limit: offset + limit, offset: 0, forMergedFeed: true }),
      listAnnouncementsCompat({
        whereClause: announcementWhereClause,
        limit: offset + limit,
        offset: 0,
        forMergedFeed: true,
      }),
    ]);

    const curatedItems = curated.map((item) => ({
      ...item,
      type: "curated" as const,
    }));
    const announcementItems = announce.map((item) => ({
      ...item,
      type: "announcement" as const,
    }));
    const combined = [...curatedItems, ...announcementItems].sort((a, b) =>
      compareNewsByDateAndRelevance(a, b, "desc", (a, b) =>
        Buffer.compare(Buffer.from(a.title), Buffer.from(b.title)) ||
        Buffer.compare(Buffer.from(a.id), Buffer.from(b.id))
      )
    );

    return Response.json({
      data: combined.slice(offset, offset + limit),
      meta,
    });
  } catch (error) {
    console.error("[api/news] GET failed:", error);
    return Response.json(
      { error: "Failed to fetch news", code: "DB_QUERY_ERROR" },
      { status: 500 }
    );
  }
}
