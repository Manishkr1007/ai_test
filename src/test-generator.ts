import OpenAI from "openai";
import type { GenerateTestRequest, GenerateTestResponse } from "./types.js";

const DEFAULT_FRAMEWORK = "mocha";
const DEFAULT_LANGUAGE = "typescript";

const SYSTEM_PROMPT = `You are an expert software tester. Generate comprehensive unit tests for the given source code.
Rules:
- Output ONLY valid test code, no explanations or markdown code blocks.
- Use Mocha (describe, it) and Chai (expect) for assertions.
- Use Chai: expect(value).to.equal(x), expect(fn).to.throw(), expect(x).to.be.true, etc.
- Cover happy path, edge cases, and error conditions.
- Mock external dependencies where needed.
- Use descriptive test names in describe/it.
- For TypeScript: use ESM import { expect } from "chai"; and import the module under test.
- Export or define the test suite so it can be executed with: npx mocha --extensions ts.`;

function buildUserPrompt(req: GenerateTestRequest): string {
  const lang = req.language ?? DEFAULT_LANGUAGE;
  const framework = req.framework ?? DEFAULT_FRAMEWORK;
  const fileHint = req.fileName ? ` (file: ${req.fileName})` : "";
  return `Generate unit tests for this ${lang} code${fileHint} using ${framework} with Chai.

Source code:
\`\`\`${lang}
${req.sourceCode}
\`\`\`

Return only the test file content, no markdown or extra text. Use Mocha describe/it and Chai expect.`;
}

export async function generateTests(
  openai: OpenAI,
  request: GenerateTestRequest
): Promise<GenerateTestResponse> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(request) },
    ],
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("OpenAI returned empty test code");
  }

  let testCode = content;
  if (testCode.startsWith("```")) {
    const match = testCode.match(/```(?:typescript|ts|javascript|js)?\s*([\s\S]*?)```/);
    testCode = match ? match[1].trim() : testCode.replace(/^```\w*\n?|```$/g, "").trim();
  }

  return {
    testCode,
    framework: request.framework ?? DEFAULT_FRAMEWORK,
    language: request.language ?? DEFAULT_LANGUAGE,
  };
}
