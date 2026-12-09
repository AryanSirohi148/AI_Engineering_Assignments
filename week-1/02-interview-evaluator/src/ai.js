import { ChatGoogle } from "@langchain/google";
import { buildEvaluatorSystemPrompt, buildEvaluatorUserPrompt } from "./prompts.js";

export function createChatModel({ apiKey, model, temperature, maxOutputTokens }) {
  return new ChatGoogle({ apiKey, model, temperature, maxOutputTokens });
}

export function extractAIMessageText(aiMessage) {
  if (!aiMessage || typeof aiMessage !== "object") {
    return null;
  }

  const { content } = aiMessage;
  if (typeof content === "string") {
    const trimmed = content.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(content)) {
    const parts = content
      .filter((block) => {
        if (typeof block === "string") return true;
        if (!block || typeof block !== "object") return false;
        if (block.type === "thinking" || block.type === "reasoning") return false;
        return block.type === "text" || typeof block.text === "string";
      })
      .map((block) => (typeof block === "string" ? block : block.text ?? ""))
      .map((text) => text.trim())
      .filter(Boolean);

    if (parts.length > 0) {
      return parts.join("\n");
    }
  }

  return null;
}

export function createInterviewEvaluator({ llm }) {
  const systemPrompt = buildEvaluatorSystemPrompt();

  return async function evaluateAnswer(input) {
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: buildEvaluatorUserPrompt(input) }
    ];

    const aiMessage = await llm.invoke(messages);
    const text = extractAIMessageText(aiMessage);
    if (!text) {
      throw new Error("LangChain model returned an empty evaluation.");
    }
    return text;
  };
}
