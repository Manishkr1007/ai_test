# AI Test Automation

Backend app that uses **OpenAI** to generate unit tests and runs them in **GitHub Actions** CI/CD.

## Features

- **Unit tests**: Send source code → get Mocha + Chai unit tests.
- **REST API**: `POST /api/generate-tests` (code).
- **CLI**: Generate tests for a file from the command line.
- **GitHub Actions**: CI runs unit tests automatically on push/PR.

## Setup

1. **Install**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set your OpenAI API key:

   ```bash
   cp .env.example .env
   # Edit .env: OPENAI_API_KEY=sk-...
   ```

3. **Build**

   ```bash
   npm run build
   ```

## Usage

### API server

```bash
npm run dev
# or
npm start
```

**Generate unit tests (from source code):**

```bash
curl -X POST http://localhost:3000/api/generate-tests \
  -H "Content-Type: application/json" \
  -d '{"sourceCode": "export function add(a,b) { return a+b; }", "language": "typescript", "framework": "mocha"}'
```

### CLI

**Unit tests (from a source file):**

```bash
npm run generate-tests -- src/sample.ts
# Optional: specify output path
npm run generate-tests -- src/sample.ts src/sample.generated.test.ts
```

### Run tests

```bash
# Unit tests (Mocha + Chai)
npm test
```

## GitHub CI/CD

### Automatic CI

- **Trigger**: Push or PR to `main`/`master`.
- **Steps**: Checkout → Node 20 → `npm ci` → `npm run build` → `npm test`.
- Optional job **Generate tests with OpenAI** runs on push to `main` if `OPENAI_API_KEY` is set (generates tests for `src/sample.ts`).

### Manual: generate unit tests and open a PR

1. **Actions** → **Generate unit tests (OpenAI)** → **Run workflow**.
2. Enter **Path to source file** (e.g. `src/utils.ts`) and optionally **Output test file path**.
3. Run the workflow; it will generate tests and open a PR.

### Secrets

- **`OPENAI_API_KEY`**: Required for test generation in GitHub Actions. Add in **Settings → Secrets and variables → Actions**.

## Project layout

```
├── .github/workflows/
│   ├── ci.yml              # Build + unit tests
│   └── generate-tests.yml  # Manual: generate tests + PR
├── src/
│   ├── index.ts            # Express API
│   ├── test-generator.ts   # OpenAI unit test generation
│   ├── cli.ts              # CLI: generate tests for a file
│   ├── runner.ts           # Test runner for CI
│   ├── sample.ts / sample.test.ts
├── package.json
├── .mocharc.json
└── README.md
```

## License

MIT
