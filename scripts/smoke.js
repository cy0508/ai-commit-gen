import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  [
    "src/cli.js",
    "--diff",
    "diff --git a/README.md b/README.md\n+++ b/README.md\n+add usage docs",
    "--lang",
    "en"
  ],
  { cwd: new URL("..", import.meta.url), encoding: "utf8" }
);

if (result.status !== 0) {
  console.error(result.stderr);
  process.exit(result.status ?? 1);
}

if (!/docs: update README/.test(result.stdout.trim())) {
  console.error(`Unexpected smoke output: ${result.stdout}`);
  process.exit(1);
}

console.log("Smoke test passed.");
