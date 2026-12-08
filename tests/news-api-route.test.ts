import { Buffer } from "node:buffer";
import { beforeEach, expect, mock, test } from "bun:test";
import { NextRequest } from "next/server";
import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { compareNewsByDateAndRelevance } from "../src/lib/news-sorting";

type Item = { id: string; title: string; date: Date; relevance: number; company?: string };
const curated: Item[] = [
  { id: "c1", title: "First", date: new Date("2026-12-07T08:00:00Z"), relevance: 9 },
  { id: "c2", title: "Third", date: new Date("2026-12-07T10:00:00Z"), relevance: 5 },
  { id: "c3", title: "Fifth", date: new Date("2026-12-05T10:00:00Z"), relevance: 5 },
];
const announcements: Item[] = [
  { id: "a1", title: "Second", date: new Date("2026-12-07T09:00:00Z"), relevance: 7, company: "DCBuilder" },
  { id: "a2", title: "Fourth", date: new Date("2026-12-06T09:00:00Z"), relevance: 5, company: "dcbuilder" },
  { id: "a3", title: "Other company", date: new Date("2026-12-08T09:00:00Z"), relevance: 10, company: "Other" },
];
const reads: { count: boolean; announcement: boolean; limit?: number; offset?: number; where?: SQL; order?: SQL[] }[] = [];
let curatedRows = curated;
let missingRelevance = false;
let failure: Error | undefined;
const dialect = new PgDialect();
const select = mock((selection?: Record<string, unknown>) => ({
  from: (table: unknown) => {
    const isAnnouncement = table === schema.announcements;
    const isCount = !!selection?.count;
    const read: (typeof reads)[number] = { count: isCount, announcement: isAnnouncement };
    reads.push(read);
    const result = () => {
      if (failure) throw failure;
      if (missingRelevance && !selection) {
        throw new Error("Failed query", {
          cause: Object.assign(new Error('column "relevance" does not exist'), { code: "42703" }),
        });
      }
      let rows = isAnnouncement ? announcements : curatedRows;
      if (isAnnouncement && read.where) {
        expect(dialect.sqlToQuery(read.where).sql).toContain("lower(\"announcements\".\"company\") = 'dcbuilder'");
        rows = rows.filter((item) => item.company?.toLowerCase() === "dcbuilder");
      }
      if (isCount) return [{ count: rows.length }];
      // Simulate the database's bytewise ordering rather than the runtime locale.
      rows = rows.map((row) => missingRelevance ? { ...row, relevance: 5 } : row)
        .sort((a, b) => compareNewsByDateAndRelevance(a, b, "desc", (a, b) =>
          Buffer.compare(Buffer.from(a.title), Buffer.from(b.title)) || a.id.localeCompare(b.id)
        ));
      return rows.slice(read.offset ?? 0, (read.offset ?? 0) + (read.limit ?? rows.length));
    };
    const chain = {
      where: (where?: SQL) => { read.where = where; return chain; },
      orderBy: (...order: SQL[]) => { read.order = order; return chain; },
      limit: (limit: number) => { read.limit = limit; return chain; },
      offset: (offset: number) => { read.offset = offset; return chain; },
      then: (resolve: (value: unknown) => unknown, reject: (error: unknown) => unknown) =>
        Promise.resolve().then(result).then(resolve, reject),
    };
    return chain;
  },
}));
mock.module("@/db", () => ({ ...schema, db: { select } }));
const { GET } = await import("../src/app/api/v1/news/route");
beforeEach(() => {
  reads.length = 0;
  curatedRows = curated;
  missingRelevance = false;
  failure = undefined;
});

async function getPage(query: string) {
  const response = await GET(new NextRequest(`https://dcbuilder.dev/api/v1/news?${query}`));
  expect(response.status).toBe(200);
  return response.json();
}

test("offset paginates the combined sorted feed and counts the entire filtered sources", async () => {
  const first = await getPage("limit=2");
  const second = await getPage("limit=2&offset=2");
  const last = await getPage("limit=2&offset=4");
  expect(first.data.map((item: Item) => item.id)).toEqual(["c1", "a1"]);
  expect(second.data.map((item: Item) => item.id)).toEqual(["c2", "a2"]);
  expect(last.data.map((item: Item) => item.id)).toEqual(["c3"]);
  expect(first.data.map((item: { type: string }) => item.type)).toEqual(["curated", "announcement"]);
  for (const page of [first, second, last]) {
    expect(page.meta).toEqual({ total: 5, curatedCount: 3, announcementsCount: 2 });
  }
  expect(reads.filter((read) => !read.count).map(({ limit, offset }) => [limit, offset]))
    .toEqual([[2, 0], [2, 0], [4, 0], [4, 0], [6, 0], [6, 0]]);
  expect(reads.filter((read) => read.count).every((read) => read.limit === undefined)).toBe(true);
});

test("offset beyond the last item returns an empty page with the real total", async () => {
  expect(await getPage("limit=2&offset=20")).toEqual({
    data: [], meta: { total: 5, curatedCount: 3, announcementsCount: 2 },
  });
});

test("missing relevance compatibility reads retain pagination, counts and company filtering", async () => {
  missingRelevance = true;
  const page = await getPage("limit=2&offset=2");
  expect(page.data.map((item: Item) => item.id)).toEqual(["c1", "a2"]);
  expect(page.data.every((item: Item) => item.relevance === 5)).toBe(true);
  expect(page.meta).toEqual({ total: 5, curatedCount: 3, announcementsCount: 2 });
});

test("invalid pagination uses existing defaults", async () => {
  const page = await getPage("limit=-1&offset=invalid");
  expect(page.data).toHaveLength(5);
  expect(reads.filter((read) => !read.count).every((read) => read.limit === 50 && read.offset === 0)).toBe(true);
});

test("database failure remains an explicit error", async () => {
  failure = new Error("database unavailable");
  const response = await GET(new NextRequest("https://dcbuilder.dev/api/v1/news"));
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({ error: "Failed to fetch news", code: "DB_QUERY_ERROR" });
});

test("a huge offset returns the real total without loading entire source tables", async () => {
  expect(await getPage("limit=1&offset=2147483647")).toEqual({
    data: [], meta: { total: 5, curatedCount: 3, announcementsCount: 2 },
  });
  expect(reads).toHaveLength(2);
  expect(reads.every((read) => read.count)).toBe(true);
});

test("adjacent pages preserve the database order for tied dates and relevance", async () => {
  const date = new Date("2026-12-09T08:00:00Z");
  curatedRows = [
    { id: "c4", title: "Éclair", date, relevance: 9 },
    { id: "c3", title: "zebra", date, relevance: 9 },
    { id: "c2", title: "Zebra", date, relevance: 9 },
    { id: "c1", title: "Zebra", date, relevance: 9 },
  ];

  const first = await getPage("limit=2");
  const second = await getPage("limit=2&offset=2");

  expect(first.data.map((item: Item) => item.id)).toEqual(["c1", "c2"]);
  expect(second.data.map((item: Item) => item.id)).toEqual(["c3", "c4"]);
  for (const { order } of reads.filter((read) => !read.count)) {
    const sortKeys = order?.slice(-3).map((field) => dialect.sqlToQuery(field).sql);
    expect(sortKeys).toEqual([
      expect.stringContaining("date_trunc('milliseconds',"),
      expect.stringContaining('"title" collate "C" asc'),
      expect.stringContaining('"id" collate "C" asc'),
    ]);
  }
});
