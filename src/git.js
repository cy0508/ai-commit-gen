import { spawnSync } from "node:child_process";

export function readGitDiff({ staged = true, cwd = process.cwd() } = {}) {
  const args = staged ? ["diff", "--staged"] : ["diff"];
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });

  if (result.error) {
    throw new Error(`Failed to run git: ${result.error.message}`);
  }

  if (result.status !== 0) {
    throw new Error((result.stderr || "git diff failed").trim());
  }

  return result.stdout;
}
