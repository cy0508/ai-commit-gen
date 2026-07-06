const TYPE_RULES = [
  ["test", /(?:^|\n)(?:\+\+\+ b\/)?(?:tests?|__tests__|spec)\//i],
  ["docs", /(?:README|CHANGELOG|\.md|docs\/)/i],
  ["ci", /(?:\.github\/workflows|gitlab-ci|circleci|jenkins)/i],
  ["build", /(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|Dockerfile|pyproject\.toml|pom\.xml)/i],
  ["style", /(?:prettier|eslint|format|stylelint)/i],
  ["fix", /(?:fix|bug|error|exception|crash|handle|guard)/i],
  ["refactor", /(?:rename|extract|refactor|cleanup|simplify)/i],
  ["feat", /(?:add|create|implement|support|enable|new)/i]
];

export function analyzeDiff(diff) {
  const files = [...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((match) => match[1]);
  const additions = countLines(diff, "+");
  const deletions = countLines(diff, "-");
  const changedNames = summarizeFiles(files);
  const text = diff.toLowerCase();
  const type = TYPE_RULES.find(([, pattern]) => pattern.test(text))?.[0] || inferTypeFromFiles(files);

  return {
    type,
    files,
    additions,
    deletions,
    summary: changedNames
  };
}

export function buildOfflineMessage(analysis, config = {}) {
  const type = config.type || analysis.type;
  const scope = config.scope || inferScope(analysis.files);
  const prefix = scope ? `${type}(${scope})` : type;

  if (config.lang === "zh") {
    return `${prefix}: 更新${analysis.summary}`;
  }

  const verb = type === "fix" ? "fix" : type === "docs" ? "update" : type === "test" ? "add" : "update";
  return `${prefix}: ${verb} ${analysis.summary}`;
}

function countLines(diff, marker) {
  return diff
    .split("\n")
    .filter((line) => line.startsWith(marker) && !line.startsWith(`${marker}${marker}${marker}`)).length;
}

function summarizeFiles(files) {
  if (files.length === 0) {
    return "project changes";
  }

  if (files.length === 1) {
    return normalizeFileName(files[0]);
  }

  const topFolders = [...new Set(files.map((file) => file.split("/")[0]))];
  if (topFolders.length === 1) {
    return `${topFolders[0]} changes`;
  }

  return `${files.length} files`;
}

function normalizeFileName(file) {
  return file.replace(/^src\//, "").replace(/\.[^.]+$/, "").replaceAll("/", " ");
}

function inferScope(files) {
  if (files.length === 0) {
    return "";
  }

  const folder = files[0].split("/")[0];
  return ["src", "lib", "app", "docs", "tests", "test", ".github"].includes(folder) ? folder.replace(".", "") : "";
}

function inferTypeFromFiles(files) {
  if (files.some((file) => file.endsWith(".md") || file.startsWith("docs/"))) {
    return "docs";
  }
  if (files.some((file) => /test|spec/i.test(file))) {
    return "test";
  }
  return "chore";
}
