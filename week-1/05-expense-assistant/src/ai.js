import { ChatGoogle } from "@langchain/google";
import { createAgent } from "langchain";
import { buildExpenseSystemPrompt, buildExpenseUserPrompt } from "./prompts.js";
import { requestAuthContext } from "./tools.js";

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

export function createExpenseAgent({ model, tools }) {
  return createAgent({
    model,
    tools,
    systemPrompt: buildExpenseSystemPrompt()
  });
}

export function createExpenseResponder({ agent }) {
  return async function answerExpenseQuery(prompt, { authorizeAddExpense = false } = {}) {
    const result = await requestAuthContext.run(
      { authorizeAddExpense: authorizeAddExpense === true },
      () =>
        agent.invoke({
          messages: [{ role: "user", content: buildExpenseUserPrompt(prompt) }]
        })
    );

    const messages = Array.isArray(result?.messages) ? result.messages : [];
    const toolCalls = messages.flatMap((m) => (Array.isArray(m?.tool_calls) ? m.tool_calls : []));
    console.log(
      `[Agent Trace] /expenses/chat authorized=${authorizeAddExpense === true} toolCalls=${toolCalls.length}`
    );

    const text = extractFinalText(messages);
    if (!text) {
      throw new Error("Expense agent returned an empty response.");
    }
    return text;
  };
}
