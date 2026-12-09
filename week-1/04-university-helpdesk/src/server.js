import "dotenv/config";
import { loadEnvConfig } from "./config.js";
import { buildUniversityInfoTool } from "./tools.js";
import { createChatModel, createHelpdeskAgent, createHelpdeskResponder } from "./ai.js";
import { createHelpdeskApp } from "./http.js";

const config = loadEnvConfig();
const model = createChatModel({
  apiKey: config.apiKey,
  model: config.model,
  temperature: config.temperature,
  maxOutputTokens: config.maxOutputTokens
});
const universityTool = buildUniversityInfoTool();
const agent = createHelpdeskAgent({ model, universityTool });
const answerHelpdesk = createHelpdeskResponder({ agent });
const app = createHelpdeskApp({ answerHelpdesk });

app.listen(config.port, () => {
  console.log(`University Helpdesk API listening on http://localhost:${config.port} (model: ${config.model})`);
});
