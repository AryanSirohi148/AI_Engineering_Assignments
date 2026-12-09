export const DEFAULT_WEEKS = 4;

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateCareerPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object with targetRole, currentSkills, experienceLevel, and location."
    };
  }

  const { targetRole, currentSkills, experienceLevel, location, weeksAvailable } = payload;

  if (!hasText(targetRole)) {
    return { ok: false, error: "targetRole is required and must be a non-empty string." };
  }

  if (!Array.isArray(currentSkills)) {
    return { ok: false, error: "currentSkills is required and must be an array of strings." };
  }

  const cleanedSkills = [];
  for (let idx = 0; idx < currentSkills.length; idx += 1) {
    if (!hasText(currentSkills[idx])) {
      return { ok: false, error: `currentSkills[${idx}] must be a non-empty string.` };
    }
    cleanedSkills.push(currentSkills[idx].trim());
  }

  if (!hasText(experienceLevel)) {
    return { ok: false, error: "experienceLevel is required and must be a non-empty string." };
  }

  if (!hasText(location)) {
    return { ok: false, error: "location is required and must be a non-empty string." };
  }

  let weeks = DEFAULT_WEEKS;
  if (Object.hasOwn(payload, "weeksAvailable") && weeksAvailable !== undefined) {
    if (
      typeof weeksAvailable !== "number" ||
      !Number.isInteger(weeksAvailable) ||
      weeksAvailable < 1 ||
      weeksAvailable > 52
    ) {
      return {
        ok: false,
        error: "weeksAvailable, when provided, must be an integer between 1 and 52."
      };
    }
    weeks = weeksAvailable;
  }

  return {
    ok: true,
    value: {
      targetRole: targetRole.trim(),
      currentSkills: cleanedSkills,
      experienceLevel: experienceLevel.trim(),
      location: location.trim(),
      weeksAvailable: weeks
    }
  };
}
