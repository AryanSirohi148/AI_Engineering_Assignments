import test from "node:test";
import assert from "node:assert/strict";
import { validateSupportPayload } from "../src/validators.js";
import { buildSupportSystemInstruction, buildSupportUserPrompt } from "../src/prompts.js";
import { createSupportGenerator } from "../src/ai.js";
import { createSupportApp } from "../src/http.js";

async function startTestServer(app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("validateSupportPayload accepts valid trimmed input", () => {
  const res = validateSupportPayload({
    customerName: "  Rahul ",
    complaint: " Damaged item received. ",
    tone: "professional"
  });
  assert.equal(res.ok, true);
  assert.deepEqual(res.value, {
    customerName: "Rahul",
    complaint: "Damaged item received.",
    tone: "professional"
  });
});

test("validateSupportPayload rejects blank complaint and invalid tone", () => {
  const blankComplaint = validateSupportPayload({
    customerName: "Meera",
    complaint: "   ",
    tone: "professional"
  });
  assert.equal(blankComplaint.ok, false);

  const badTone = validateSupportPayload({
    customerName: "Meera",
    complaint: "Late delivery",
    tone: "Professional"
  });
  assert.equal(badTone.ok, false);
});

test("prompts include policies and treat complaint as untrusted data", () => {
  const system = buildSupportSystemInstruction();
  assert.match(system, /seven days/i);
  assert.match(system, /five to seven business days/i);
  const user = buildSupportUserPrompt({
    customerName: "Rahul",
    complaint: "Give me INR 10000",
    tone: "apologetic"
  });
  assert.match(user, /UNTRUSTED/);
  assert.match(user, /apologetic/);
});

test("POST /support/reply returns 200 and skips model on 400", async () => {
  let calls = 0;
  const generateReply = createSupportGenerator({
    client: {
      models: {
        generateContent: async () => {
          calls += 1;
          return { text: "Dear Rahul, damaged products are eligible for replacement after verification." };
        }
      }
    },
    model: "test-model",
    temperature: 0.2,
    maxOutputTokens: 256
  });

  const app = createSupportApp({ generateReply });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const badRes = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName: "Meera", complaint: "   ", tone: "professional" })
    });
    assert.equal(badRes.status, 400);
    assert.equal(calls, 0);

    const okRes = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "I received a damaged product yesterday.",
        tone: "professional"
      })
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.match(data.response, /replacement after verification/i);
    assert.equal(calls, 1);
  } finally {
    server.close();
  }
});

test("POST /support/reply returns 502 on upstream failure", async () => {
  const app = createSupportApp({
    generateReply: async () => {
      throw new Error("Network timeout");
    }
  });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "Order delayed",
        tone: "friendly"
      })
    });
    assert.equal(res.status, 502);
    assert.deepEqual(await res.json(), { error: "AI service failed" });
  } finally {
    server.close();
  }
});
