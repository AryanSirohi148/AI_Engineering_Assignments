import { SUPPORTED_TONES } from "./policies.js";

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateSupportPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object containing customerName, complaint, and tone."
    };
  }

  const { customerName, complaint, tone } = payload;

  if (!hasText(customerName)) {
    return { ok: false, error: "customerName is required and must be a non-empty string." };
  }

  if (!hasText(complaint)) {
    return { ok: false, error: "complaint is required and must be a non-empty string." };
  }

  if (typeof tone !== "string" || !SUPPORTED_TONES.includes(tone)) {
    return { ok: false, error: `tone must be one of: ${SUPPORTED_TONES.join(", ")}.` };
  }

  return {
    ok: true,
    value: {
      customerName: customerName.trim(),
      complaint: complaint.trim(),
      tone
    }
  };
}
