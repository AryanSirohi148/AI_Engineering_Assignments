const ALLOWED_TOPICS = ["general", "news", "finance"];
const ALLOWED_DEPTHS = ["basic", "advanced"];

function readInt(raw, name, fallback, min, max) {
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new Error(`Environment variable ${name} must be an integer between ${min} and ${max}.`);
  }
  return num;
}

function readFloat(raw, name, fallback, min, max) {
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new Error(`Environment variable ${name} must be a number between ${min} and ${max}.`);
  }
  return num;
}

function readEnum(raw, name, fallback, allowed) {
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  const normalized = raw.trim().toLowerCase();
  if (!allowed.includes(normalized)) {
    throw new Error(`Environment variable ${name} must be one of: ${allowed.join(", ")}.`);
  }
  return normalized;
}

export function loadEnvConfig(env = process.env) {
  const apiKey = typeof env.GEMINI_API_KEY === "string" ? env.GEMINI_API_KEY.trim() : "";
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required in environment variables.");
  }

  const tavilyApiKey = typeof env.TAVILY_API_KEY === "string" ? env.TAVILY_API_KEY.trim() : "";
  if (!tavilyApiKey) {
    throw new Error("TAVILY_API_KEY is required in environment variables.");
  }

  const model =
    typeof env.GEMINI_MODEL === "string" && env.GEMINI_MODEL.trim() !== ""
      ? env.GEMINI_MODEL.trim()
      : "gemini-3.5-flash-lite";

  return {
    port: readInt(env.PORT, "PORT", 8083, 1, 65535),
    apiKey,
    tavilyApiKey,
    model,
    temperature: readFloat(env.GEMINI_TEMPERATURE, "GEMINI_TEMPERATURE", 0.2, 0, 2),
    maxOutputTokens: readInt(env.GEMINI_MAX_OUTPUT_TOKENS, "GEMINI_MAX_OUTPUT_TOKENS", 2048, 1, 8192),
    tavilyMaxResults: readInt(env.TAVILY_MAX_RESULTS, "TAVILY_MAX_RESULTS", 5, 1, 20),
    tavilyTopic: readEnum(env.TAVILY_TOPIC, "TAVILY_TOPIC", "general", ALLOWED_TOPICS),
    tavilySearchDepth: readEnum(env.TAVILY_SEARCH_DEPTH, "TAVILY_SEARCH_DEPTH", "basic", ALLOWED_DEPTHS)
  };
}
