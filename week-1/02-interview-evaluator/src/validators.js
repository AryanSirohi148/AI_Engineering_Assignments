import { VALID_DIFFICULTIES } from "./rubric.js";

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateInterviewPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object with topic, difficulty, question, and candidateAnswer."
    };
  }

  const { topic, difficulty, question, candidateAnswer, referenceAnswer } = payload;

  if (!hasText(topic)) {
    return { ok: false, error: "topic is required and must be a non-empty string." };
  }

  if (!hasText(difficulty)) {
    return { ok: false, error: "difficulty is required and must be a non-empty string." };
  }

  const normalizedDifficulty = difficulty.trim().toLowerCase();
  if (!VALID_DIFFICULTIES.includes(normalizedDifficulty)) {
    return {
      ok: false,
      error: `difficulty must be one of: ${VALID_DIFFICULTIES.join(", ")}.`
    };
  }

  if (!hasText(question)) {
    return { ok: false, error: "question is required and must be a non-empty string." };
  }

  if (!hasText(candidateAnswer)) {
    return { ok: false, error: "candidateAnswer is required and must be a non-empty string." };
  }

  const hasReference = Object.hasOwn(payload, "referenceAnswer") && referenceAnswer !== undefined;
  if (hasReference && !hasText(referenceAnswer)) {
    return { ok: false, error: "referenceAnswer, when provided, must be a non-empty string." };
  }

  const value = {
    topic: topic.trim(),
    difficulty: normalizedDifficulty,
    question: question.trim(),
    candidateAnswer: candidateAnswer.trim()
  };

  if (hasReference) {
    value.referenceAnswer = referenceAnswer.trim();
  }

  return { ok: true, value };
}
