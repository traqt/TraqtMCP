# Security Policy

## Scoped API Key Design
- Traqt MCP keys (`traqt_mcp_...`) are shown once on creation at [traqt.net/mcp](https://traqt.net/mcp) and stored **SHA-256 hashed at rest**.
- Keys can be scoped to a single `appId` or your workspace and revoked in 1 click at any time.
- Write tools only save editable drafts inside your Traqt Studio — they spend **0 video/image credits** and never auto-post to social channels or App Store Connect.
- Never commit `TRAQT_API_KEY` into `.cursor/mcp.json`, `.vscode/mcp.json`, or source control.

## Reporting a Vulnerability
Please do not open a public GitHub issue for security vulnerabilities. Report suspected issues privately by contacting the Traqt team via [https://traqt.net/mcp](https://traqt.net/mcp) or emailing security@traqt.net with reproduction steps.
