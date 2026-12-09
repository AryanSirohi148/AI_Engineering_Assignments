import "dotenv/config";
import { loadEnvConfig } from "./config.js";
import { createCareerAgent, createCareerAnalyzer, createChatModel, createSearchTool } from "./ai.js";
import { createCareerApp } from "./http.js";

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

const agent = createCareerAgent({ model, searchTool });
const analyzeCareer = createCareerAnalyzer({ agent });
const app = createCareerApp({ analyzeCareer });

app.listen(config.port, () => {
  console.log(`Career Research API listening on http://localhost:${config.port} (model: ${config.model})`);
});
