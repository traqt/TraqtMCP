<p align="center">
  <a href="https://traqt.net/mcp">
    <img src="./assets/traqt-mcp-demo.gif" alt="Traqt MCP v2.0 — Connect Claude Code or Codex and turn 'get me installs for my app' into ASO fixes, TikTok carousels, and App Store screenshots" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://traqt.net/mcp"><img src="https://img.shields.io/badge/MCP-v2.0.0-C85A32?style=flat-square" alt="MCP v2.0.0" /></a>
  <a href="https://traqt.net/api/mcp"><img src="https://img.shields.io/badge/Transport-Streamable%20HTTP%20%2B%20stdio-1C1A18?style=flat-square" alt="Streamable HTTP + stdio" /></a>
  <a href="https://traqt.net/api/mcp/skill.md"><img src="https://img.shields.io/badge/Agent%20Skill-SKILL.md-1C1A18?style=flat-square" alt="Agent Skill" /></a>
  <a href="https://www.npmjs.com/package/@traqt/mcp"><img src="https://img.shields.io/badge/npm-%40traqt%2Fmcp-1C1A18?style=flat-square" alt="npm @traqt/mcp" /></a>
  <a href="https://github.com/traqt/TraqtMCP/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-1C1A18?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <strong><a href="https://github.com/traqt/TraqtMCP/releases/download/v2.0.0/traqt-mcp-demo.mp4">Watch 1080p Demo (with audio)</a></strong> ·
  <strong><a href="https://traqt.net/mcp">Get Scoped API Key</a></strong> ·
  <strong><a href="https://traqt.net/docs/mcp-server">Docs</a></strong> ·
  <strong><a href="https://traqt.net/api/mcp/skill.md">Live SKILL.md</a></strong> ·
  <strong><a href="https://traqt.net/audit">Free App Store Audit</a></strong>
</p>

---

## Why Traqt MCP?

Most mobile apps stall after launch because ASO, localized screenshots, and short-form creatives happen in a disconnected browser tab weeks after shipping. **Traqt MCP v2.0** brings full mobile app growth directly into **Claude Code, Cursor, OpenAI Codex, Windsurf, Gemini CLI, Claude Desktop, and VS Code**:

- **5 Free Public Tools (Zero Auth Required):** Audit any live Apple App Store or Google Play listing, mine competitor 1-star complaints for cold-stranger TikTok hooks, draft 5-slide TikTok carousels + 15s UGC scripts, pull verified winning hooks, and validate Apple 30/30/100 character limits offline.
- **5 Write-Capable Workspace Tools (Scoped Bearer API Key):** Save 6-slide TikTok carousel drafts straight to **Slideshow Studio**, save 10–30s UGC scripts straight to **Video Studio**, generate 6-frame App Store/Play screenshot sets straight to **Screenshot Studio**, and inspect live growth results — with **0 video or image credits ever spent silently**.
- **Full Parity Across Remote HTTP & Local stdio:** Connect in 1 line via Streamable HTTP (`https://traqt.net/api/mcp`) or run the zero-dependency local `@traqt/mcp` stdio server + CLI (pass `TRAQT_API_KEY` to unlock all 5 workspace tools locally too).

---

## Architecture

```mermaid
flowchart LR
    A[Claude Code / Cursor / Codex / Windsurf] -->|Streamable HTTP or local stdio| B[https://traqt.net/api/mcp]
    B --> C{Auth Header / TRAQT_API_KEY?}
    C -->|No key needed| D[5 Free Public Tools<br/>Audit · Competitor Reviews · Hooks · Drafts · iOS 30/30/100]
    C -->|Bearer traqt_mcp_...| E[5 Workspace Tools<br/>List Apps · Results · Save Slideshow · Save UGC · Save Screenshots]
    E --> F[(Traqt Workspace Studio<br/>0 Credits Spent on Drafts)]
```

---

## Quick Install (Pick Your Agent)

### 1. Claude Code (Recommended — Hosted Remote HTTP)
```bash
claude mcp add --transport http traqt https://traqt.net/api/mcp
```

To unlock all 5 write-capable workspace tools, create a scoped key at **[traqt.net/mcp](https://traqt.net/mcp)** and pass your header:
```bash
claude mcp add --transport http traqt https://traqt.net/api/mcp \
  --header "Authorization: Bearer traqt_mcp_YOUR_KEY"
```

### 2. Cursor / Windsurf / Claude Desktop (Remote HTTP JSON)
Add to `~/.cursor/mcp.json`, `.cursor/mcp.json`, or `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "traqt": {
      "url": "https://traqt.net/api/mcp",
      "headers": {
        "Authorization": "Bearer traqt_mcp_YOUR_KEY"
      }
    }
  }
}
```
*(Omit the `headers` block if you only want the 5 free public tools.)*

### 3. Local stdio (Zero-Dependency npm Package)
```bash
# Claude Code
claude mcp add traqt -- npx -y @traqt/mcp

# OpenAI Codex
codex mcp add traqt -- npx -y @traqt/mcp

# Gemini CLI
gemini mcp add --scope user traqt npx -y @traqt/mcp
```

To enable the 5 workspace write tools in local stdio mode, pass `TRAQT_API_KEY` in your MCP server `env`:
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

### 4. VS Code (`.vscode/mcp.json`)
```json
{
  "servers": {
    "traqt": {
      "type": "http",
      "url": "https://traqt.net/api/mcp",
      "headers": {
        "Authorization": "Bearer traqt_mcp_YOUR_KEY"
      }
    }
  }
}
```

### 5. Install the Live Agent Skill (`SKILL.md`) in 1 Command
Drop Traqt's official skill into your project so Claude Code, Cursor, or Codex automatically triggers the right growth workflow when you ask to launch, audit, or market your app:
```bash
mkdir -p .claude/skills/traqt-app-marketing && \
  curl -fsSL https://traqt.net/api/mcp/skill.md -o .claude/skills/traqt-app-marketing/SKILL.md
```

---

## All 10 Live MCP Tools

### Free Public Tools (No API Key Required)

| Tool | What it does | Key Inputs |
| :--- | :--- | :--- |
| `audit_app_store_listing` | Scores any live iOS App Store or Google Play page from **A to F (0–100)** across icon clarity, screenshots, keywords, and reviews, returning a shareable scorecard URL. | `storeUrl`, `country?` |
| `mine_competitor_reviews` | Analyzes a competitor's live store listing to surface top user friction themes, a challenger positioning angle, and **5 cold-stranger TikTok hooks**. | `storeUrl` |
| `draft_tiktok_carousel_and_ugc` | Reads any live App Store or Play Store URL and writes a **5-slide TikTok photo carousel**, a **15s scene-by-scene UGC video script**, and a founder launch post. | `storeUrl` |
| `get_tiktok_ugc_hooks` | Pulls live verified winning consumer app hooks paired with Traqt's 2026 carousel & 15s UGC ad templates. | `category?`, `format?` |
| `validate_ios_metadata` | Offline Apple **30/30/100** character checker catching over-limit fields, spaces after commas, duplicate words, and wasted stop words — returns a cleaned keyword field. | `title`, `subtitle?`, `keywords?` |

### Write-Capable Workspace Tools (`Authorization: Bearer traqt_mcp_...` or `TRAQT_API_KEY`)

Generate a free scoped key in 1 click at **[traqt.net/mcp](https://traqt.net/mcp)**.

| Tool | Mode | What it writes / reads | Credits Spent |
| :--- | :--- | :--- | :--- |
| `list_workspace_apps` | Read | Lists all apps in your Traqt workspace with `appId`, latest ASO score, slideshows/videos counts, and remaining credits. | **0** |
| `save_slideshow_draft` | **Write** | Generates and saves a **6-slide natural-daylight TikTok carousel draft** straight into Slideshow Studio (returns direct edit link). | **0** |
| `save_ugc_brief` | **Write** | Generates and saves a **10–30s UGC video script & scene breakdown** straight into Video Studio (returns direct edit link). | **0** |
| `save_screenshot_brief` | **Write** | Generates and saves a complete **6-frame App Store (6.9" / 6.5") or Google Play screenshot set** inside Screenshot Studio. | **0** |
| `get_workspace_results` | Read | Returns latest ASO score, asset counts, recent content log views/installs, and saved marketing memory for your app. | **0** |

---

## Example Prompts & Real Outputs

Just talk to your agent normally after connecting Traqt:

- *"Audit my App Store page at https://apps.apple.com/us/app/... and fix my iOS 30/30/100 keywords."*
- *"Mine competitor reviews for https://apps.apple.com/us/app/... and save a 6-slide TikTok carousel draft to my Traqt workspace."*
- *"Create a 15-second UGC video brief for my app in Video Studio and generate a dark-charcoal 6-frame iOS 6.9\" screenshot set."*

<details>
<summary><strong>Example Output: <code>validate_ios_metadata</code></strong></summary>

```markdown
# iOS App Store Metadata Check: PASS

- **Title**: 21/30 chars (ok) - Kozy: Breathing Timer
- **Subtitle**: 20/30 chars (ok) - Quiet anxiety in 90s
- **Keywords**: 17/100 chars (ok)

## Cleaned Keyword Field
calm,sleep,stress
```

</details>

<details>
<summary><strong>Example Output: <code>save_slideshow_draft</code> (Write Tool)</strong></summary>

```markdown
# Saved TikTok Slideshow Draft in Traqt

- **App**: Kozy (appId: 42)
- **Slideshow ID**: 188 · **Title**: 3 tiny habits for 2pm anxiety
- **Cover Hook**: 3 tiny things that finally stopped my 2pm spiral
- **Slides**: 6 ready for review (0 image credits spent)
- **Open in Slideshow Studio**: https://traqt.net/app/42/slideshows/188
```

</details>

---

## Security & Scoped API Keys

- **SHA-256 Hashed at Rest:** Plaintext `traqt_mcp_...` keys are shown once on creation and never stored in plaintext.
- **Optional App Scoping:** Scope a key to a single `appId` or your full workspace, and revoke any key in 1 click from **[traqt.net/mcp](https://traqt.net/mcp)**.
- **Zero Silent Spend & Zero Auto-Posting:** Write tools only create editable drafts inside your Traqt Studio. They never spend video/image credits and never publish to TikTok, Instagram, YouTube, or App Store Connect without your explicit approval.

---

## Terminal CLI

Run Traqt directly from your shell without an MCP client:

```bash
# Run a live A to F App Store or Google Play audit
npx -y @traqt/mcp audit "https://apps.apple.com/us/app/strava-run-bike-hike/id426826309" --country us

# Mine competitor friction themes & 5 cold-stranger TikTok hooks
npx -y @traqt/mcp mine "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"

# Draft a 5-slide TikTok carousel and 15s UGC video script
npx -y @traqt/mcp draft "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"

# Pull live verified TikTok UGC hooks by category
npx -y @traqt/mcp hooks --category consumer --format both

# List apps in your Traqt workspace (uses TRAQT_API_KEY)
TRAQT_API_KEY=traqt_mcp_YOUR_KEY npx -y @traqt/mcp apps

# Validate Apple iOS 30/30/100 metadata locally (offline)
npx -y @traqt/mcp validate \
  --title "Kozy: Breathing Timer" \
  --subtitle "Quiet anxiety in 90s" \
  --keywords "calm,sleep,stress"
```

---

## Development & Testing

```bash
npm install
npm test
```

---

## Links

- **Setup & Scoped API Keys:** [https://traqt.net/mcp](https://traqt.net/mcp)
- **Full MCP Documentation:** [https://traqt.net/docs/mcp-server](https://traqt.net/docs/mcp-server)
- **Hosted Streamable HTTP Endpoint:** `https://traqt.net/api/mcp`
- **Live Agent Skill:** [https://traqt.net/api/mcp/skill.md](https://traqt.net/api/mcp/skill.md)
- **Official MCP Registry ID:** `io.github.traqt/traqt-mcp`
