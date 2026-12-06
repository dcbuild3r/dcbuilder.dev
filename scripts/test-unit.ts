const glob = new Bun.Glob("tests/*.test.{ts,tsx}");
const files = Array.from(glob.scanSync({ cwd: process.cwd() })).sort();
const env = {
  ...process.env,
  // Tests that mock the database still need a URL when importing its client.
  DATABASE_URL: process.env.DATABASE_URL?.trim() ||
    process.env.DATABASE_URL_DEV?.trim() ||
    "postgresql://postgres:password@127.0.0.1:5432/dcbuilder_dev",
};

let failed = false;

for (const file of files) {
  console.log(`\n[test:unit] ${file}`);

  const testProcess = Bun.spawn(["bun", "test", file], {
    stdout: "inherit",
    stderr: "inherit",
    env,
  });

  const exitCode = await testProcess.exited;
  if (exitCode !== 0) {
    failed = true;
  }
}

process.exit(failed ? 1 : 0);

