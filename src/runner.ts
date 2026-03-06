/**
 * Test runner - runs Mocha tests. Can be invoked from CI.
 * Build with: npm run build
 * Run: node dist/runner.js [optional glob pattern]
 */
import { spawn } from "child_process";
import { existsSync } from "fs";
import { resolve } from "path";

const defaultSpec = "src/**/*.test.ts";
const pattern = process.argv[2] ?? defaultSpec;

const mochaPath = resolve(process.cwd(), "node_modules", "mocha", "bin", "mocha.js");
const mocharc = resolve(process.cwd(), ".mocharc.json");

if (!existsSync(mochaPath)) {
  console.error("Mocha not found. Run: npm install");
  process.exit(1);
}

const args = [mochaPath, pattern, "--extensions", "ts"];
if (existsSync(mocharc)) {
  args.push("--config", mocharc);
}

const proc = spawn(process.execPath, args, {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NODE_OPTIONS: "--import tsx" },
});

proc.on("close", (code) => {
  process.exit(code ?? 0);
});
