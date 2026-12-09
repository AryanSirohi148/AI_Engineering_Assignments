import { GoogleGenAI } from "@google/genai";
import { buildSupportSystemInstruction, buildSupportUserPrompt } from "./prompts.js";

export function createGeminiClient(apiKey) {
  return new GoogleGenAI({ apiKey });
}

export function extractGeminiText(sdkResponse) {
  if (!sdkResponse || typeof sdkResponse !== "object") {
    return null;
  }
  if (typeof sdkResponse.text === "string" && sdkResponse.text.trim().length > 0) {
    return sdkResponse.text.trim();
  }
  return null;
}

export function createSupportGenerator({ client, model, temperature, maxOutputTokens }) {
  const systemInstruction = buildSupportSystemInstruction();

  return async function generateReply(input) {
    const result = await client.models.generateContent({
      model,
      contents: buildSupportUserPrompt(input),
      config: {
        systemInstruction,
        temperature,
        maxOutputTokens
      }
    });

    const reply = extractGeminiText(result);
    if (!reply) {
      throw new Error("Gemini returned an empty response.");
    }
    return reply;
  };
}
