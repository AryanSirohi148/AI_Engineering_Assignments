export function validateShoppingPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  if (typeof payload.prompt !== "string" || payload.prompt.trim().length === 0) {
    return { ok: false, error: "Field 'prompt' must be a non-empty string." };
  }

  return { ok: true, value: { prompt: payload.prompt.trim() } };
}
