import test from "node:test";
import assert from "node:assert/strict";
import { analyzeDiff, buildOfflineMessage } from "../src/heuristics.js";

test("generates docs commit for README changes", () => {
  const diff = "diff --git a/README.md b/README.md\n+++ b/README.md\n+add install docs";
  const analysis = analyzeDiff(diff);

  assert.equal(analysis.type, "docs");
  assert.equal(buildOfflineMessage(analysis), "docs: update README");
});

test("honors type, scope, and Chinese language options", () => {
  const diff = "diff --git a/src/cli.js b/src/cli.js\n+++ b/src/cli.js\n+add --lang option";
  const analysis = analyzeDiff(diff);

  assert.equal(
    buildOfflineMessage(analysis, { type: "feat", scope: "cli", lang: "zh" }),
    "feat(cli): 更新cli"
  );
});

test("summarizes multiple files", () => {
  const diff = [
    "diff --git a/src/a.js b/src/a.js",
    "+++ b/src/a.js",
    "+add a",
    "diff --git a/test/a.test.js b/test/a.test.js",
    "+++ b/test/a.test.js",
    "+add test"
  ].join("\n");
  const analysis = analyzeDiff(diff);

  assert.equal(analysis.files.length, 2);
  assert.equal(buildOfflineMessage(analysis, { type: "feat" }), "feat(src): update 2 files");
});

for (const [file, change, expected] of [
  ["docs/usage.md", "+fix a typo", "docs(docs): update docs usage"],
  ["tests/parser.test.js", "+test(\"handles empty input\", parseEmpty);", "test(tests): add tests parser.test"],
  [".github/workflows/ci.yml", "+    - run: npm test", "ci(github): update .github workflows ci"],
  ["package.json", '+  "version": "0.1.1",', "chore: update package"],
  ["src/parser.js", "+// Fix a crash on empty input", "fix(src): fix parser"]
]) {
  test(`infers the offline message for ${file}`, () => {
    const diff = [`diff --git a/${file} b/${file}`, `--- a/${file}`, `+++ b/${file}`, change].join("\n");
    const analysis = analyzeDiff(diff);

    assert.deepEqual(analysis.files, [file]);
    assert.equal(buildOfflineMessage(analysis), expected);
  });
}
