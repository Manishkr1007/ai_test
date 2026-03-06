#!/usr/bin/env node
import "dotenv/config";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname, join } from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";
import { generateTests } from "./test-generator.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const args = process.argv.slice(2);
  const filePath = args[0];
  const outPath = args[1];

  if (!filePath) {
    console.error("Usage: npm run generate-tests -- <source-file> [output-test-file]");
    process.exit(1);
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("Set OPENAI_API_KEY in .env or environment");
    process.exit(1);
  }

  const openai = new OpenAI({ apiKey });
  const absPath = resolve(process.cwd(), filePath);
  if (!existsSync(absPath)) {
    console.error("File not found:", absPath);
    process.exit(1);
  }

  const sourceCode = readFileSync(absPath, "utf-8");
  const ext = absPath.split(".").pop() ?? "";
  const language = ext === "ts" || ext === "tsx" ? "typescript" : "javascript";
  const defaultOut = join(
    dirname(absPath),
    absPath.replace(/\.[^.]+$/, "") + ".test." + ext
  );
  const outputPath = outPath ? resolve(process.cwd(), outPath) : defaultOut;

  console.log("Generating tests for:", absPath);
  const result = await generateTests(openai, {
    sourceCode,
    language,
    framework: "mocha",
    fileName: filePath,
  });

  writeFileSync(outputPath, result.testCode, "utf-8");
  console.log("Tests written to:", outputPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
