# Authentication & Scoped API Keys

The 3 offline validators and 4 public intelligence tools work with **zero authentication**.

To unlock the 5 workspace tools (`list_workspace_apps`, `save_slideshow_draft`, `save_ugc_brief`, `save_screenshot_brief`, `get_workspace_results`), generate a free scoped key at **[https://traqt.net/mcp](https://traqt.net/mcp)**.

## Remote Streamable HTTP (`https://traqt.net/api/mcp`)
Send the key as a standard Bearer header:
```text
Authorization: Bearer traqt_mcp_YOUR_KEY
```

## Local stdio (`npx -y @traqt/mcp`)
Pass the key via the `TRAQT_API_KEY` environment variable:
```json
{
  "mcpServers": {
    "traqt": {
      "command": "npx",
      "args": ["-y", "@traqt/mcp"],
      "env": {
        "TRAQT_API_KEY": "traqt_mcp_YOUR_KEY"
      }
    }
  }
}
```

## Safety Guarantees
- Keys are **SHA-256 hashed at rest** and shown only once on creation.
- Keys can be scoped to a single `appId` or revoked in 1 click.
- MCP write tools only create editable studio drafts — they never spend video/image credits silently and never auto-publish.
