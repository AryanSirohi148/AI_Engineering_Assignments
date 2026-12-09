export function validateExpensePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const { prompt, authorizeAddExpense } = payload;
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return { ok: false, error: "Field 'prompt' must be a non-empty string." };
  }

  if (authorizeAddExpense !== undefined && typeof authorizeAddExpense !== "boolean") {
    return { ok: false, error: "Field 'authorizeAddExpense' must be a boolean when provided." };
  }

  return {
    ok: true,
    value: {
      prompt: prompt.trim(),
      authorizeAddExpense: authorizeAddExpense === true
    }
  };
}
