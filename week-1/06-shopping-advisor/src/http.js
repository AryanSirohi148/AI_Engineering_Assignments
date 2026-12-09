import express from "express";
import { validateShoppingPayload } from "./validators.js";

export function createShoppingApp({ answerShoppingQuery }) {
  const app = express();
  app.use(express.json());

  app.post("/shopping/chat", async (req, res) => {
    const check = validateShoppingPayload(req.body);
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }

    try {
      const text = await answerShoppingQuery(check.value.prompt);
      if (typeof text !== "string" || text.trim().length === 0) {
        return res.status(502).json({ error: "AI service failed" });
      }
      return res.status(200).json({ response: text.trim() });
    } catch (err) {
      const code = err?.status ?? err?.code ?? "UNKNOWN";
      console.error(`[POST /shopping/chat] Upstream failure (${code})`);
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
