import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import { generateTests } from "./test-generator.js";
import type { GenerateTestRequest } from "./types.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", openai: !!openai });
  });

  app.post("/api/generate-tests", async (req, res) => {
    if (!openai) {
      return res.status(503).json({ error: "OPENAI_API_KEY not configured" });
    }

    const body = req.body as GenerateTestRequest;
    if (!body?.sourceCode || typeof body.sourceCode !== "string") {
      return res.status(400).json({ error: "sourceCode is required (string)" });
    }

    try {
      const result = await generateTests(openai, {
        sourceCode: body.sourceCode,
        language: body.language ?? "typescript",
        framework: body.framework ?? "mocha",
        fileName: body.fileName,
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Test generation failed";
      res.status(500).json({ error: message });
    }
  });

  return app;
}

