# ai-commit-gen

AI-powered Git commit message generator. It reads your `git diff`, understands the change, and outputs a concise Conventional Commit message.

This project follows the top recommendation from the high-score open-source project plan: a practical developer tool with a real recurring pain point, high usage frequency, simple MVP, and strong expansion space.

## Demo

```bash
git add .
aicmt --lang zh
# feat(cli): 添加中文提交信息生成
```

```bash
aicmt --provider openai --api-key sk-...
# feat(config): add provider configuration
```

## Why It Can Attract Stars

- Every developer writes commit messages.
- Conventional Commits are widely used but easy to forget.
- The CLI is tiny and can be tried in one minute.
- Offline mode works without API keys, so demos are reliable.
- OpenAI-compatible and Ollama modes leave room for community PRs.

## Features

- Generate Conventional Commit messages from staged diff.
- Supports English and Chinese output.
- Supports `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `style`, `perf`, `ci`, `build`.
- Works with OpenAI-compatible APIs.
- Works with local Ollama models.
- Has offline heuristic fallback for no-key usage.
- Optional `--commit` mode runs `git commit -m`.
- Config stored at `~/.aicmt/config.json`.

## Install

```bash
npm install -g ai-commit-gen
```

During local development:

```bash
git clone https://github.com/yourname/ai-commit-gen.git
cd ai-commit-gen
npm link
```

## Usage

```bash
git add .
aicmt
```

Generate Chinese:

```bash
aicmt --lang zh
```

Read unstaged changes:

```bash
aicmt --all
```

Force type and scope:

```bash
aicmt --type feat --scope cli
```

Generate and commit:

```bash
aicmt --commit
```

Initialize config:

```bash
aicmt --init --provider openai --model gpt-4o-mini --lang zh
```

Use OpenAI-compatible API:

```bash
aicmt --provider openai --api-key "$OPENAI_API_KEY"
```

Use Ollama:

```bash
ollama run llama3.1
aicmt --provider ollama --model llama3.1
```

## Configuration

`~/.aicmt/config.json`

```json
{
  "provider": "offline",
  "model": "gpt-4o-mini",
  "baseUrl": "",
  "apiKey": "",
  "lang": "en"
}
```

Environment variables:

- `AICMT_PROVIDER`
- `AICMT_MODEL`
- `AICMT_BASE_URL`
- `AICMT_API_KEY`
- `AICMT_LANG`

## Development

```bash
npm test
npm run check
```

## Good First Issues

- Add more offline rules in `src/heuristics.js`.
- Add support for commit body generation.
- Add prompt templates for more languages.
- Add shell completion.
- Add README screenshots or GIF demo.
- Add CI workflow.

See [GitHub Launch Checklist](GITHUB_LAUNCH_CHECKLIST.md) for the first-week promotion plan.

## Roadmap

- Interactive message picker.
- Commit body and breaking-change detection.
- Git hook integration.
- More local model providers.
- VS Code extension.
- Star-history badge and npm download badge after publishing.

## License

MIT
