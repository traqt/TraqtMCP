# Architecture

TraqtMCP uses a clean **open-core architecture** with zero runtime dependencies:

1. **Offline Local Layer (`src/validators/` + `src/tools.ts`):**
   - `validate_ios_metadata`, `validate_android_metadata`, and `check_app_store_readiness` execute 100% locally in Node.js with zero network calls.
   - Safe for CI pipelines, air-gapped checks, and instant pre-commit feedback.

2. **Public Intelligence & Workspace Layer (`src/api.ts` → `https://traqt.net/api/mcp`):**
   - Hosted Streamable HTTP endpoint (JSON-RPC 2.0, MCP protocol `2025-06-18` / `2025-03-26`).
   - Local stdio (`@traqt/mcp`) forwards live store scraping, review mining, and authenticated workspace draft creation over HTTPS to `https://traqt.net/api/mcp`.
   - All AI generation, creative rendering, and data pipelines stay server-side so the npm package remains tiny, fast, and dependency-free.
