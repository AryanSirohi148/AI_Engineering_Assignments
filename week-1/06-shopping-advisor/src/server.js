import "dotenv/config";
import { loadEnvConfig } from "./config.js";
import { buildShoppingTools } from "./tools.js";
import { createChatModel, createSearchTool, createShoppingAgent, createShoppingResponder } from "./ai.js";
import { createShoppingApp } from "./http.js";

const config = loadEnvConfig();
const model = createChatModel({
  apiKey: config.apiKey,
  model: config.model,
  temperature: config.temperature,
  maxOutputTokens: config.maxOutputTokens
});
const searchTool = createSearchTool({
  apiKey: config.tavilyApiKey,
  maxResults: config.tavilyMaxResults,
  topic: config.tavilyTopic,
  searchDepth: config.tavilySearchDepth
});
const tools = [...buildShoppingTools(), searchTool];
const agent = createShoppingAgent({ model, tools });
const answerShoppingQuery = createShoppingResponder({ agent });
const app = createShoppingApp({ answerShoppingQuery });

app.listen(config.port, () => {
  console.log(`Shopping Advisor API listening on http://localhost:${config.port} (model: ${config.model})`);
});
