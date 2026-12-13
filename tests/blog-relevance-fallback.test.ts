import { afterEach, describe, expect, mock, test } from "bun:test";
import { dbTableExportPlaceholders } from "./helpers/db-module-mock";

function createMissingRelevanceError(tableName: string) {
  const error = new Error("Failed query");
  (error as Error & { cause?: Error }).cause = new Error(
    `column "${tableName}"."relevance" does not exist`
  );
  return error;
}

describe("getAllPosts relevance fallback", () => {
  afterEach(() => {
    mock.restore();
  });

  test("falls back to default relevance when blog_posts.relevance is missing", async () => {
    const blogPosts = {
      __table: "blog_posts",
      published: Symbol("published"),
      date: Symbol("date"),
    };

    mock.module("@/db", () => ({
      ...dbTableExportPlaceholders,
      db: {
        select: (selection?: Record<string, unknown>) => ({
          from: (table: { __table: string }) => ({
            where: () => ({
              orderBy: async () => {
                if (!selection) {
                  throw createMissingRelevanceError(table.__table);
                }

                return [
                  {
                    slug: "fallback-post",
                    title: "Fallback Post",
                    date: new Date("2026-04-10T00:00:00.000Z"),
                    description: "Fallback summary",
                    content: "word ".repeat(300),
                    source: null,
                    sourceUrl: null,
                    image: null,
                    published: true,
                  },
                ];
              },
            }),
          }),
        }),
      },
      blogPosts,
    }));

    const { getAllPosts } = await import(`../src/lib/blog?blog-relevance-fallback=${Date.now()}`);
    const posts = await getAllPosts();

    expect(posts).toEqual([
      {
        slug: "fallback-post",
        title: "Fallback Post",
        date: "2026-04-10",
        createdAt: "2026-04-10T00:00:00.000Z",
        updatedAt: "2026-04-10T00:00:00.000Z",
        description: "Fallback summary",
        source: undefined,
        sourceUrl: undefined,
        readingTime: 2,
        image: undefined,
        relevance: 5,
      },
    ]);
  });
});

describe("homepage writing query", () => {
  afterEach(() => mock.restore());

  test.each([false, true])("limits the database read to three posts (legacy schema %p)", async (legacy) => {
    const limits: number[] = [];
    mock.module("@/db", () => ({
      ...dbTableExportPlaceholders,
      blogPosts: { date: Symbol("date"), published: Symbol("published"), relevance: Symbol("relevance") },
      db: {
        select: (selection?: Record<string, unknown>) => ({
          from: () => ({
            where: () => ({
              orderBy: () => ({
                limit: (count: number) => {
                  if (legacy && !selection) throw createMissingRelevanceError("blog_posts");
                  limits.push(count);
                  return [];
                },
              }),
            }),
          }),
        }),
      },
    }));
    const { getLatestPosts } = await import(`../src/lib/blog?homepage-limit=${legacy}`);
    expect(await getLatestPosts()).toEqual([]);
    expect(limits).toEqual([3]);
  });
});
