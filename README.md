# @traqt/mcp — TikTok Carousels, UGC Ads & App Store ASO for Claude Code, Codex & Cursor

> **Free, zero-dependency MCP server, CLI, and Agent Skill** that lets coding agents draft tailored **TikTok photo carousels**, **15-second UGC video ad scripts**, **live 10-second App Store / Google Play audits**, and **Apple 30/30/100 metadata checks** right from your terminal or editor — powered by [Traqt](https://traqt.net).

No API key required. Zero external runtime dependencies. Starts in under 80ms.

---

## Quick Install

### Claude Code
```bash
claude mcp add traqt -- npx -y @traqt/mcp
```

### OpenAI Codex
```bash
codex mcp add traqt -- npx -y @traqt/mcp
```

### Cursor / Windsurf / Claude Desktop
Add this to your MCP config (`~/.cursor/mcp.json`, `claude_desktop_config.json`, etc.):

```json
{
  "mcpServers": {
    "traqt": {
      "command": "npx",
      "args": ["-y", "@traqt/mcp"]
    }
  }
}
```

### Install as an Agent Skill (Claude Code / Codex)
Copy `skills/traqt-app-marketing/SKILL.md` into your `.claude/skills/traqt-app-marketing/` or `.codex/skills/traqt-app-marketing/` directory.

---

## Terminal CLI (No MCP Setup Needed)

```bash
# Draft a 5-slide TikTok carousel + 15s UGC video script from any App Store / Play Store link
npx -y @traqt/mcp draft "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"

# Run a free 10-second A–F App Store / Google Play ASO audit
npx -y @traqt/mcp audit "https://apps.apple.com/us/app/strava-run-bike-hike/id426826309"

# Get proven 2026 TikTok carousel & UGC video hook formulas
npx -y @traqt/mcp hooks --category consumer

# Validate Apple iOS 30/30/100 character limits locally (offline)
npx -y @traqt/mcp validate \
  --title "Kozy: Breathing Timer" \
  --subtitle "Quiet anxiety in 90s" \
  --keywords "calm,sleep,stress,panic,relief"
```

---

## Included MCP Tools

| Tool | What it does | Auth required |
|------|--------------|---------------|
| `draft_tiktok_carousel_and_ugc` | Reads a live App Store or Google Play link and drafts a 5-slide TikTok photo carousel, a 15-second UGC video script (scenes, on-screen text, voiceover), and a launch post — with a link to render the 2K visuals & AI UGC video on Traqt. | Free (none) |
| `get_tiktok_ugc_hooks` | Returns live winning hooks from [traqt.net/top](https://traqt.net/top) paired with Traqt's 2026 TikTok carousel and 15-second UGC ad formulas. | Free (none) |
| `audit_app_store_listing` | Runs a live 10-second A–F ASO audit covering title/subtitle clarity, keyword gaps, screenshots, and recent user review themes, with a shareable scorecard URL. | Free (none) |
| `validate_ios_metadata` | Instant offline validator for Apple's 30-char title, 30-char subtitle, and 100-char keyword field (flags spaces after commas, duplicate words, and wasted stop words). | Offline |

### Included MCP Prompts
- `market-my-app` — Generates a TikTok carousel draft, 15s UGC script, and live App Store audit in one turn.
- `ugc-campaign` — Builds a 1-week TikTok carousel and UGC video testing plan for your app.

---

## From Text Drafts to Finished Visuals & Videos

Coding agents can draft your scripts and slide copy, while **[Traqt](https://traqt.net)** turns them into finished assets:
- Render **2K natural-daylight 9:16 TikTok carousels** with your real app screenshots
- Generate **15-second AI UGC video ads** with consistent presenters locked per app
- Auto-post to **TikTok, Instagram Reels, and YouTube Shorts**
- Launch **pay-per-view creator bounties** so you only pay for verified views

---

## Development & Testing

```bash
npm install
npm test
```

## License

MIT © [Traqt](https://traqt.net)
