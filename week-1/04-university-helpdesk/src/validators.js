export function validateHelpdeskPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const { prompt } = payload;
  if (typeof prompt !== "string") {
    return { ok: false, error: "Field 'prompt' is required and must be a string." };
  }

  const trimmed = prompt.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: "Field 'prompt' must be a non-empty string." };
  }

  return { ok: true, value: { prompt: trimmed } };
}
