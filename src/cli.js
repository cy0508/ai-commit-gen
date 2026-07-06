#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { loadConfig, saveConfig, getConfigPath } from "./config.js";
import { readGitDiff } from "./git.js";
import { generateCommitMessage } from "./generator.js";
import { parseArgs, printHelp } from "./options.js";

async function main(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);

  if (options.help) {
    printHelp();
    return 0;
  }

  if (options.version) {
    console.log("ai-commit-gen 0.1.0");
    return 0;
  }

  if (options.init) {
    const config = loadConfig();
    saveConfig({
      provider: options.provider || config.provider || "offline",
      model: options.model || config.model || "gpt-4o-mini",
      baseUrl: options.baseUrl || config.baseUrl || "",
      lang: options.lang || config.lang || "en"
    });
    console.log(`Config written to ${getConfigPath()}`);
    return 0;
  }

  const config = { ...loadConfig(), ...compactOptions(options) };
  const diff = options.diffText || readGitDiff({ staged: options.staged, cwd: process.cwd() });

  if (!diff.trim()) {
    console.error("No diff found. Run `git add .` first, or pass --all to read unstaged changes.");
    return 1;
  }

  const result = await generateCommitMessage(diff, config);
  console.log(result.message);

  if (options.commit) {
    const commit = spawnSync("git", ["commit", "-m", result.message], {
      cwd: process.cwd(),
      encoding: "utf8",
      stdio: "inherit"
    });
    return commit.status ?? 1;
  }

  return 0;
}

function compactOptions(options) {
  return Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined && value !== false)
  );
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(error.message || String(error));
    process.exitCode = 1;
  }
);
