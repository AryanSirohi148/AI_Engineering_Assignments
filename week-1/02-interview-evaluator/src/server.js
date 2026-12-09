import "dotenv/config";
import { loadEnvConfig } from "./config.js";
import { createChatModel, createInterviewEvaluator } from "./ai.js";
import { createInterviewApp } from "./http.js";

const config = loadEnvConfig();
const llm = createChatModel({
  apiKey: config.apiKey,
  model: config.model,
  temperature: config.temperature,
  maxOutputTokens: config.maxOutputTokens
});

const evaluateAnswer = createInterviewEvaluator({ llm });
const app = createInterviewApp({ evaluateAnswer });

app.listen(config.port, () => {
  console.log(`Interview Evaluator API listening on http://localhost:${config.port} (model: ${config.model})`);
});
