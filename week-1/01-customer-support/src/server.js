import "dotenv/config";
import { loadEnvConfig } from "./config.js";
import { createGeminiClient, createSupportGenerator } from "./ai.js";
import { createSupportApp } from "./http.js";

const config = loadEnvConfig();
const client = createGeminiClient(config.apiKey);
const generateReply = createSupportGenerator({
  client,
  model: config.model,
  temperature: config.temperature,
  maxOutputTokens: config.maxOutputTokens
});

const app = createSupportApp({ generateReply });
app.listen(config.port, () => {
  console.log(`Customer Support API listening on http://localhost:${config.port} (model: ${config.model})`);
});
