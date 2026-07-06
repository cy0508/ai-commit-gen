import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export function getConfigPath() {
  return join(homedir(), ".aicmt", "config.json");
}

export function loadConfig() {
  const path = getConfigPath();
  if (!existsSync(path)) {
    return defaultConfig();
  }

  try {
    return { ...defaultConfig(), ...JSON.parse(readFileSync(path, "utf8")) };
  } catch {
    return defaultConfig();
  }
}

export function saveConfig(config) {
  const path = getConfigPath();
  mkdirSync(join(homedir(), ".aicmt"), { recursive: true });
  writeFileSync(path, JSON.stringify({ ...defaultConfig(), ...config }, null, 2), "utf8");
}

function defaultConfig() {
  return {
    provider: process.env.AICMT_PROVIDER || "offline",
    model: process.env.AICMT_MODEL || "gpt-4o-mini",
    baseUrl: process.env.AICMT_BASE_URL || "",
    apiKey: process.env.AICMT_API_KEY || "",
    lang: process.env.AICMT_LANG || "en"
  };
}
