import "dotenv/config";
import { loadEnvConfig } from "./config.js";
import { createLedgerStore } from "./ledger.js";
import { buildExpenseTools } from "./tools.js";
import { createChatModel, createExpenseAgent, createExpenseResponder } from "./ai.js";
import { createExpenseApp } from "./http.js";

const config = loadEnvConfig();
const store = createLedgerStore();
const tools = buildExpenseTools(store);
const model = createChatModel({
  apiKey: config.apiKey,
  model: config.model,
  temperature: config.temperature,
  maxOutputTokens: config.maxOutputTokens
});
const agent = createExpenseAgent({ model, tools });
const answerExpenseQuery = createExpenseResponder({ agent });
const app = createExpenseApp({ answerExpenseQuery });

app.listen(config.port, () => {
  console.log(`Expense Assistant API listening on http://localhost:${config.port} (model: ${config.model})`);
});
