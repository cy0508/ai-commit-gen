export function parseArgs(argv) {
  const options = {
    staged: true,
    provider: undefined,
    model: undefined,
    baseUrl: undefined,
    apiKey: undefined,
    lang: undefined,
    type: undefined,
    scope: undefined,
    commit: false,
    init: false,
    help: false,
    version: false,
    diffText: undefined
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => argv[++index];

    switch (arg) {
      case "--help":
      case "-h":
        options.help = true;
        break;
      case "--version":
      case "-v":
        options.version = true;
        break;
      case "--init":
        options.init = true;
        break;
      case "--all":
        options.staged = false;
        break;
      case "--staged":
        options.staged = true;
        break;
      case "--commit":
        options.commit = true;
        break;
      case "--provider":
        options.provider = next();
        break;
      case "--model":
        options.model = next();
        break;
      case "--base-url":
        options.baseUrl = next();
        break;
      case "--api-key":
        options.apiKey = next();
        break;
      case "--lang":
        options.lang = next();
        break;
      case "--type":
        options.type = next();
        break;
      case "--scope":
        options.scope = next();
        break;
      case "--diff":
        options.diffText = next();
        break;
      default:
        if (arg.startsWith("--")) {
          throw new Error(`Unknown option: ${arg}`);
        }
        throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return options;
}

export function printHelp() {
  console.log(`ai-commit-gen

Generate Conventional Commit messages from git diff.

Usage:
  aicmt                       Generate from staged diff
  aicmt --all                 Generate from unstaged diff
  aicmt --lang zh             Generate Chinese message
  aicmt --type feat --scope cli
  aicmt --provider openai --api-key <key>
  aicmt --provider ollama --model llama3.1
  aicmt --commit              Generate and run git commit -m

Options:
  --staged                    Read git diff --staged (default)
  --all                       Read git diff
  --provider <offline|openai|ollama>
  --model <name>
  --base-url <url>
  --api-key <key>
  --lang <en|zh>
  --type <feat|fix|docs|refactor|test|chore|style|perf|ci|build>
  --scope <name>
  --diff <text>               Use explicit diff text, useful for tests
  --init                      Write ~/.aicmt/config.json
  --commit                    Run git commit -m with the generated message
  --help
  --version`);
}
