import test from "node:test";
import assert from "node:assert/strict";
import { validateCareerPayload } from "../src/validators.js";
import { createCareerAnalyzer } from "../src/ai.js";
import { createCareerApp } from "../src/http.js";

async function startTestServer(app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("validateCareerPayload accepts empty currentSkills and optional weeksAvailable", () => {
  const res = validateCareerPayload({
    targetRole: "AI Engineer",
    currentSkills: [],
    experienceLevel: "Beginner",
    location: "India",
    weeksAvailable: 6
  });
  assert.equal(res.ok, true);
  assert.equal(res.value.weeksAvailable, 6);
  assert.deepEqual(res.value.currentSkills, []);
});

test("validateCareerPayload rejects missing targetRole and non-array skills", () => {
  const missingRole = validateCareerPayload({
    currentSkills: ["JavaScript"],
    experienceLevel: "Fresher",
    location: "India"
  });
  assert.equal(missingRole.ok, false);
  assert.match(missingRole.error, /targetRole/);

  const badSkills = validateCareerPayload({
    targetRole: "Backend Developer",
    currentSkills: "Node.js",
    experienceLevel: "Fresher",
    location: "India"
  });
  assert.equal(badSkills.ok, false);
});

test("POST /career/analyze returns final agent text only", async () => {
  const analyzeCareer = createCareerAnalyzer({
    agent: {
      invoke: async () => ({
        messages: [
          { role: "user", content: "hi" },
          { role: "assistant", content: "", tool_calls: [{ name: "tavily_search", args: { query: "Backend India" } }] },
          { role: "tool", content: "{}" },
          { role: "assistant", content: "1. Current Market Requirements\nNode.js and SQL\n6. Source URLs\nhttps://example.com" }
        ]
      })
    }
  });

  const app = createCareerApp({ analyzeCareer });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        currentSkills: ["JavaScript", "Node.js"],
        experienceLevel: "Fresher",
        location: "India"
      })
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.match(body.response, /Current Market Requirements/);
    assert.equal(body.messages, undefined);
  } finally {
    server.close();
  }
});
