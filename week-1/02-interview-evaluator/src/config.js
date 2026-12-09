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

export function loadEnvConfig(env = process.env) {
  const apiKey = typeof env.GEMINI_API_KEY === "string" ? env.GEMINI_API_KEY.trim() : "";
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required in environment variables.");
  }

  const model =
    typeof env.GEMINI_MODEL === "string" && env.GEMINI_MODEL.trim() !== ""
      ? env.GEMINI_MODEL.trim()
      : "gemini-3.5-flash-lite";

  return {
    port: readInt(env.PORT, "PORT", 8082, 1, 65535),
    apiKey,
    model,
    temperature: readFloat(env.GEMINI_TEMPERATURE, "GEMINI_TEMPERATURE", 0.2, 0, 2),
    maxOutputTokens: readInt(env.GEMINI_MAX_OUTPUT_TOKENS, "GEMINI_MAX_OUTPUT_TOKENS", 1024, 1, 8192)
  };
}
