import { ChatGoogle } from "@langchain/google";
import { createAgent } from "langchain";
import { buildHelpdeskSystemPrompt, buildHelpdeskUserPrompt } from "./prompts.js";

export function createChatModel({ apiKey, model, temperature, maxOutputTokens }) {
  return new ChatGoogle({ apiKey, model, temperature, maxOutputTokens });
}

export function extractFinalText(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return null;
  }
  const last = messages.at(-1);
  if (!last || typeof last !== "object") {
    return null;
  }

  const { content } = last;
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

export function createHelpdeskAgent({ model, universityTool }) {
  return createAgent({
    model,
    tools: [universityTool],
    systemPrompt: buildHelpdeskSystemPrompt()
  });
}

export function createHelpdeskResponder({ agent }) {
  return async function answerHelpdesk(prompt) {
    const result = await agent.invoke({
      messages: [{ role: "user", content: buildHelpdeskUserPrompt(prompt) }]
    });

    const messages = Array.isArray(result?.messages) ? result.messages : [];
    const toolCalls = messages.flatMap((m) => (Array.isArray(m?.tool_calls) ? m.tool_calls : []));
    console.log(`[Agent Trace] /helpdesk/chat toolCalls=${toolCalls.length}`);

    const text = extractFinalText(messages);
    if (!text) {
      throw new Error("Helpdesk agent returned an empty response.");
    }
    return text;
  };
}
