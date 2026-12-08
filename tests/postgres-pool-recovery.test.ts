import { expect, spyOn, test } from "bun:test";
import net from "node:net";
import postgres from "postgres";
import { getPostgresClientOptions } from "../src/db/postgres-connection";

test("failed connections release hosted pool slots so later reads can reconnect", async () => {
  let attempts = 0;
  // Use real sockets and driver cleanup, but inject errors without network access.
  const connect = spyOn(net.Socket.prototype, "connect").mockImplementation(function (this: net.Socket) {
    attempts++;
    queueMicrotask(() => this.destroy(Object.assign(new Error("connection refused"), { code: "ECONNREFUSED" })));
    return this;
  });
  const url = "postgresql://test:test@127.0.0.2:5432/test";
  const options = getPostgresClientOptions(url);
  expect(options.max).toBe(2);
  const client = postgres(url, { ...options, connect_timeout: 0.1, backoff: () => 0 });
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const result = await Promise.race([
          client`select 1`.then(() => "connected", (error: { code: string }) => error.code),
          new Promise<string>((resolve) => {
            timer = setTimeout(() => resolve("pool slot stranded"), 500);
          }),
        ]);
        expect(result).toBe("ECONNREFUSED");
      } finally {
        clearTimeout(timer);
      }
    }
    expect(attempts).toBe(4);
  } finally {
    await client.end({ timeout: 0 });
    connect.mockRestore();
  }
});
