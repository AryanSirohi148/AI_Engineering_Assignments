import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent } from "langchain";
import { buildCareerSystemPrompt, buildCareerUserPrompt } from "./prompts.js";

export function createChatModel({ apiKey, model, temperature, maxOutputTokens }) {
  return new ChatGoogle({ apiKey, model, temperature, maxOutputTokens });
}

export function createSearchTool({ apiKey, maxResults, topic, searchDepth }) {
  const search = new TavilySearch({
    tavilyApiKey: apiKey,
    maxResults,
    topic,
    searchDepth
  });

  const baseCall = search._call.bind(search);
  search._call = async (input, runManager) => {
    console.log(
      `[Tool Call] ${search.name}`,
      JSON.stringify({ query: input?.query, topic: input?.topic ?? topic, searchDepth: input?.searchDepth ?? searchDepth })
    );
    const output = await baseCall(input, runManager);
    if (output && typeof output === "object" && "error" in output) {
      console.warn(`[Tool Output] ${search.name} error: ${output.error}`);
    } else {
      const count = Array.isArray(output?.results) ? output.results.length : 0;
      console.log(`[Tool Output] ${search.name} returned ${count} result(s)`);
    }
    return output;
  };

  return search;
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

export function createCareerAgent({ model, searchTool }) {
  return createAgent({
    model,
    tools: [searchTool],
    systemPrompt: buildCareerSystemPrompt()
  });
}

export function createCareerAnalyzer({ agent }) {
  return async function analyzeCareer(profile) {
    const result = await agent.invoke({
      messages: [{ role: "user", content: buildCareerUserPrompt(profile) }]
    });

    const messages = Array.isArray(result?.messages) ? result.messages : [];
    const toolCalls = messages.flatMap((m) => (Array.isArray(m?.tool_calls) ? m.tool_calls : []));
    console.log(
      `[Agent Trace] /career/analyze role=${JSON.stringify(profile.targetRole)} location=${JSON.stringify(profile.location)} toolCalls=${toolCalls.length}`
    );

    const text = extractFinalText(messages);
    if (!text) {
      throw new Error("Career agent returned an empty response.");
    }
    return text;
  };
}
