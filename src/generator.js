import { analyzeDiff, buildOfflineMessage } from "./heuristics.js";

export async function generateCommitMessage(diff, config = {}) {
  const provider = config.provider || "offline";

  if (provider === "openai") {
    return {
      provider,
      message: await generateWithOpenAI(diff, config)
    };
  }

  if (provider === "ollama") {
    return {
      provider,
      message: await generateWithOllama(diff, config)
    };
  }

  return {
    provider: "offline",
    message: buildOfflineMessage(analyzeDiff(diff), config)
  };
}

async function generateWithOpenAI(diff, config) {
  const apiKey = config.apiKey || process.env.OPENAI_API_KEY || process.env.AICMT_API_KEY;
  if (!apiKey) {
    throw new Error("OpenAI-compatible provider requires --api-key or AICMT_API_KEY.");
  }

  const baseUrl = trimSlash(config.baseUrl || "https://api.openai.com/v1");
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: config.model || "gpt-4o-mini",
      temperature: 0.2,
      messages: buildMessages(diff, config)
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI-compatible request failed: ${response.status} ${await response.text()}`);
  }

  const payload = await response.json();
  return cleanupMessage(payload.choices?.[0]?.message?.content || "");
}

async function generateWithOllama(diff, config) {
  const baseUrl = trimSlash(config.baseUrl || "http://localhost:11434");
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model || "llama3.1",
      stream: false,
      messages: buildMessages(diff, config)
    })
  });

  if (!response.ok) {
    throw new Error(`Ollama request failed: ${response.status} ${await response.text()}`);
  }

  const payload = await response.json();
  return cleanupMessage(payload.message?.content || "");
}

function buildMessages(diff, config) {
  const language = config.lang === "zh" ? "Chinese" : "English";
  const typeHint = config.type ? `Use type "${config.type}".` : "Choose the best type.";
  const scopeHint = config.scope ? `Use scope "${config.scope}".` : "Add a scope only when it is obvious.";

  return [
    {
      role: "system",
      content:
        "You generate concise Conventional Commit messages. Return one line only. No markdown, no explanation."
    },
    {
      role: "user",
      content: `Language: ${language}. ${typeHint} ${scopeHint}

Generate a commit message for this git diff:

${diff.slice(0, 12000)}`
    }
  ];
}

function cleanupMessage(message) {
  return message.trim().replace(/^```[\s\S]*?\n?/, "").replace(/```$/, "").split("\n")[0].trim();
}

function trimSlash(value) {
  return value.replace(/\/+$/, "");
}
