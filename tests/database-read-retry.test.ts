import { expect, mock, test } from "bun:test";
import { withDatabaseReadRetry } from "../src/lib/database-read-retry";

test.each(["CONNECT_TIMEOUT", "ETIMEDOUT", "ECONNRESET", "ECONNREFUSED", "CONNECTION_CLOSED"])(
  "retries a read once after a wrapped %s and returns the recovered data",
  async (code) => {
    const error = new Error("Failed query", { cause: Object.assign(new Error("connection failed"), { code }) });
    const load = mock(async () => ["recovered"])
      .mockRejectedValueOnce(error);
    expect(await withDatabaseReadRetry(load)).toEqual(["recovered"]);
    expect(load).toHaveBeenCalledTimes(2);
  },
);

test("propagates a persistent connection failure after two attempts", async () => {
  const error = Object.assign(new Error("connection timed out"), { code: "CONNECT_TIMEOUT" });
  const load = mock(async () => { throw error; });
  await expect(withDatabaseReadRetry(load)).rejects.toBe(error);
  expect(load).toHaveBeenCalledTimes(2);
});

test.each(["42703", "42P01", "28P01", "57014", undefined])(
  "does not retry schema, credential, query or unclassified errors (%s)",
  async (code) => {
    const error = Object.assign(new Error("query failed"), { code });
    const load = mock(async () => { throw error; });
    await expect(withDatabaseReadRetry(load)).rejects.toBe(error);
    expect(load).toHaveBeenCalledTimes(1);
  },
);
