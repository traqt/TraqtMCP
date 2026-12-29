# Contributing to TraqtMCP

Contributions are welcome — especially new offline Apple App Store / Google Play validation rules, editor setup examples, and focused Agent Skills.

## Local Setup

Requirements: **Node.js >= 18.18.0** (zero runtime dependencies).

```bash
git clone https://github.com/traqt/TraqtMCP.git
cd TraqtMCP
npm install
npm test
```

## Guidelines
- **Keep `@traqt/mcp` zero-dependency at runtime.** Use built-in Node APIs (`fetch`, `node:fs`, `node:path`) only.
- **Keep offline validators fast and deterministic.** Offline tools must never require an API key or make network requests.
- **Write tests** in `tests/mcp.test.mjs` covering both the stdio MCP JSON-RPC interface and the CLI subcommand.
- Run `npm run typecheck && npm test` before opening a PR.
