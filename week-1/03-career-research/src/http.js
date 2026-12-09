import express from "express";
import { validateCareerPayload } from "./validators.js";

export function createCareerApp({ analyzeCareer }) {
  const app = express();
  app.use(express.json());

  app.post("/career/analyze", async (req, res) => {
    const check = validateCareerPayload(req.body);
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }

    try {
      const text = await analyzeCareer(check.value);
      if (typeof text !== "string" || text.trim().length === 0) {
        return res.status(502).json({ error: "AI service failed" });
      }
      return res.status(200).json({ response: text.trim() });
    } catch (err) {
      const code = err?.status ?? err?.code ?? "UNKNOWN";
      console.error(`[POST /career/analyze] Upstream failure (${code})`);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
    return res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
