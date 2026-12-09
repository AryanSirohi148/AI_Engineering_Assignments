import test from "node:test";
import assert from "node:assert/strict";
import { findUniversityPolicy } from "../src/knowledgeBase.js";
import { buildUniversityInfoTool } from "../src/tools.js";
import { buildHelpdeskSystemPrompt } from "../src/prompts.js";
import { createHelpdeskResponder } from "../src/ai.js";
import { createHelpdeskApp } from "../src/http.js";

async function startTestServer(app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("findUniversityPolicy handles normalization, aliases, and missing topics", () => {
  const fees = findUniversityPolicy("  FEES  ");
  assert.equal(fees.found, true);
  assert.match(fees.information, /December 5/);

  const exams = findUniversityPolicy("exams");
  assert.equal(exams.found, true);
  assert.equal(exams.topic, "examination");

  const missing = findUniversityPolicy("hostel wifi");
  assert.equal(missing.found, false);
});

test("custom tool validates schema and returns policy JSON", async () => {
  const tool = buildUniversityInfoTool();
  const raw = await tool.invoke({ topic: "library" });
  const parsed = JSON.parse(raw);
  assert.equal(parsed.found, true);
  assert.match(parsed.information, /8 AM to 10 PM/);

  await assert.rejects(() => tool.invoke({ topic: "   " }));
});

test("system prompt does not leak policy facts directly", () => {
  const sys = buildHelpdeskSystemPrompt();
  assert.doesNotMatch(sys, /December 5/);
  assert.doesNotMatch(sys, /December 15/);
  assert.doesNotMatch(sys, /8 AM to 10 PM/);
});

test("POST /helpdesk/chat validates prompt and extracts final text", async () => {
  const answerHelpdesk = createHelpdeskResponder({
    agent: {
      invoke: async () => ({
        messages: [
          { role: "user", content: "hi" },
          { role: "assistant", content: "Yes, the library is open from 8 AM to 10 PM." }
        ]
      })
    }
  });
  const app = createHelpdeskApp({ answerHelpdesk });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const bad = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " })
    });
    assert.equal(bad.status, 400);

    const ok = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Can I enter the library at 9 PM?" })
    });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.match(body.response, /8 AM to 10 PM/);
  } finally {
    server.close();
  }
});
