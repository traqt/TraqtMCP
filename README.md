<p align="center">
  <a href="https://traqt.net/mcp">
    <img src="./assets/traqt-mcp-demo.gif" alt="Traqt MCP — Connect Claude Code or Codex and turn 'get me installs for my app' into ASO fixes, TikTok carousels, and App Store screenshots" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://traqt.net/mcp"><img src="https://img.shields.io/badge/MCP-v2.1.0-C85A32?style=flat-square" alt="MCP v2.1.0" /></a>
  <a href="https://glama.ai/mcp/servers/traqt/TraqtMCP"><img src="https://glama.ai/mcp/servers/traqt/TraqtMCP/badges/score.svg" alt="TraqtMCP Glama MCP server" /></a>
  <a href="https://traqt.net/api/mcp"><img src="https://img.shields.io/badge/Transport-Streamable%20HTTP%20%2B%20stdio-1C1A18?style=flat-square" alt="Streamable HTTP + stdio" /></a>
  <a href="https://www.npmjs.com/package/@traqt/mcp"><img src="https://img.shields.io/badge/npm-%40traqt%2Fmcp-1C1A18?style=flat-square" alt="npm @traqt/mcp" /></a>
  <a href="https://github.com/traqt/TraqtMCP/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-1C1A18?style=flat-square" alt="MIT License" /></a>
  <a href="https://www.tensorblock.co/mcp/servers/github-traqt-traqtmcp-1427e777"><img src="https://mcp-index.tensorblock.co/v1/servers/github-traqt-traqtmcp-1427e777/badge.svg" alt="Indexed on TensorBlock MCP Index" /></a>
</p>

<p align="center">
  <strong><a href="https://github.com/traqt/TraqtMCP/blob/main/assets/traqt-mcp-demo.mp4">Watch 1080p Demo (with audio)</a></strong> ·
  <strong><a href="https://traqt.net/mcp">Get Scoped API Key</a></strong> ·
  <strong><a href="./docs/TOOLS.md">Tool Reference</a></strong> ·
  <strong><a href="./docs/CLI.md">CLI &amp; CI Guide</a></strong> ·
  <strong><a href="https://traqt.net/audit">Free App Store Audit</a></strong>
</p>

---

## Why TraqtMCP?

Most mobile apps stall after `git push` because App Store ASO, App Review pre-flight checks, screenshots, and short-form content happen in disconnected tabs weeks later. **TraqtMCP** puts an open-core mobile app marketing toolkit directly inside **Claude Code, Cursor, OpenAI Codex, Windsurf, Gemini CLI, Claude Desktop, and VS Code**:

- **3 Offline Local Validators (Zero Auth, Zero Network):** Validate Apple iOS **30/30/100** metadata, Google Play **30/80/4000** policy & keyword density, and run an **App Review pre-flight scan** (`PrivacyInfo.xcprivacy`, Sign in with Apple Guideline 4.8, account deletion 5.1.1(v), placeholder traps) locally or in GitHub Actions CI.
- **4 Free Public Intelligence Tools (Zero Auth):** Audit any live Apple App Store or Google Play listing (A–F scorecard), mine competitor 1-star reviews for 5 cold-stranger TikTok hooks, draft 5-slide TikTok carousels + 15s UGC scripts, and pull verified consumer app hooks.
- **5 Write-Capable Studio Tools (Scoped Bearer Key):** Save 6-slide TikTok carousel drafts to **Slideshow Studio**, save 10–30s UGC scripts to **Video Studio**, generate 6-frame App Store/Play screenshot sets in **Screenshot Studio**, and inspect growth results — with **0 credits ever spent silently and zero auto-posting**.

---

## Architecture

```mermaid
flowchart LR
    A[Claude Code / Cursor / Codex / CI] -->|Offline Local stdio| B[3 Offline Validators<br/>iOS 30/30/100 · Play 30/80/4000 · App Review Pre-Flight]
    A -->|Streamable HTTP or stdio| C[https://traqt.net/api/mcp]
    C -->|No key needed| D[4 Free Public Tools<br/>Live Audit · Competitor Mining · Hooks · Drafts]
    C -->|Bearer traqt_mcp_...| E[5 Workspace Write Tools<br/>List Apps · Results · Slideshow · UGC · Screenshots]
    E --> F[(Traqt Workspace Studio<br/>0 Credits Spent on Drafts)]
```

---

## Quick Install

### 1. Claude Code (Hosted Remote HTTP — Fastest)
```bash
claude mcp add --transport http traqt https://traqt.net/api/mcp
```

Unlock the 5 workspace write tools with a free scoped key from **[traqt.net/mcp](https://traqt.net/mcp)**:
```bash
claude mcp add --transport http traqt https://traqt.net/api/mcp \
  --header "Authorization: Bearer traqt_mcp_YOUR_KEY"
```

### 2. Local stdio (Zero-Dependency npm Package — Includes Offline Validators)
```bash
# Claude Code
claude mcp add traqt -- npx -y @traqt/mcp

# OpenAI Codex
codex mcp add traqt -- npx -y @traqt/mcp

# Gemini CLI
gemini mcp add --scope user traqt npx -y @traqt/mcp
```

### 3. Cursor, Windsurf, Claude Desktop & VS Code
Ready-to-copy config files live in [`./examples/`](./examples/):
- [`examples/cursor-mcp.json`](./examples/cursor-mcp.json) + [`examples/cursor-rule-aso.mdc`](./examples/cursor-rule-aso.mdc)
- [`examples/claude-desktop-config.json`](./examples/claude-desktop-config.json)
- [`examples/vscode-mcp.json`](./examples/vscode-mcp.json)
- [`examples/github-action-aso-check.yml`](./examples/github-action-aso-check.yml) (run offline ASO & App Review checks on every PR)

### 4. Agent Skills Pack, skills.sh, Claude Code & Gemini CLI
Install all 5 focused skills ([`./skills/`](./skills/)) in one command via [`skills.sh`](https://skills.sh) (works with Claude Code, Cursor, Codex, and Windsurf):

```bash
npx skills add traqt/TraqtMCP
```

Or add directly as a Claude Code plugin marketplace or Gemini CLI extension:
```bash
# Claude Code plugin marketplace
/plugin marketplace add traqt/TraqtMCP

# Gemini CLI extension
gemini extensions install https://github.com/traqt/TraqtMCP
```

Included skills:
- [`skills/traqt-app-marketing`](./skills/traqt-app-marketing/SKILL.md) — Core mobile marketing router
- [`skills/ios-aso-audit`](./skills/ios-aso-audit/SKILL.md) — Apple 30/30/100 audit & 6-frame screenshot workflow
- [`skills/competitor-review-mining`](./skills/competitor-review-mining/SKILL.md) — Turn competitor 1-star complaints into TikTok hooks
- [`skills/tiktok-app-carousel`](./skills/tiktok-app-carousel/SKILL.md) — 6-slide natural-daylight app carousel formula
- [`skills/app-launch-week`](./skills/app-launch-week/SKILL.md) — Day 1–7 mobile app launch sprint

```bash
# Or pull the standalone SKILL.md directly
mkdir -p .claude/skills/traqt-app-marketing && \
  curl -fsSL https://traqt.net/api/mcp/skill.md -o .claude/skills/traqt-app-marketing/SKILL.md
```

---

## All 12 Tools

### Offline Local Tools (Zero Auth, Zero Network)

| Tool | What it does | Key Inputs |
| :--- | :--- | :--- |
| `validate_ios_metadata` | Checks Apple **30/30/100** character limits, spaces after commas, duplicate words, and stop words; outputs a cleaned keyword string. | `title`, `subtitle?`, `keywords?` |
| `validate_android_metadata` | Checks Google Play **30/80/4000** limits, promotional policy violations (`#1`, `best app`, title emojis), and keyword density. | `title`, `shortDescription?`, `fullDescription?` |
| `check_app_store_readiness` | Scans local Expo/iOS/Android projects or flags for top App Review blockers (Sign in with Apple 4.8, account deletion 5.1.1(v), `PrivacyInfo.xcprivacy`, placeholders). | `projectPath?`, `platform?`, boolean flags |

### Free Public Intelligence Tools (Zero Auth)

| Tool | What it does | Key Inputs |
| :--- | :--- | :--- |
| `audit_app_store_listing` | Live **A–F (0–100)** App Store / Google Play conversion & ASO scorecard with shareable permalink. | `storeUrl`, `country?` |
| `mine_competitor_reviews` | Surfaces competitor user friction themes, challenger positioning angle, and **5 cold-stranger TikTok hooks**. | `storeUrl` |
| `draft_tiktok_carousel_and_ugc` | Writes a **5-slide TikTok carousel**, **15s UGC video script**, and founder launch post from any store URL. | `storeUrl` |
| `get_tiktok_ugc_hooks` | Pulls live verified consumer app hooks paired with 2026 carousel & UGC ad templates. | `category?`, `format?` |

### Write-Capable Workspace Tools (`TRAQT_API_KEY` / Bearer Auth — 0 Credits Spent)

| Tool | Mode | What it writes / reads |
| :--- | :--- | :--- |
| `list_workspace_apps` | Read | Lists apps in your Traqt workspace with `appId`, ASO score, asset counts, and credits. |
| `save_slideshow_draft` | **Write** | Saves a **6-slide TikTok carousel draft** straight into Slideshow Studio. |
| `save_ugc_brief` | **Write** | Saves a **10–30s UGC script & scene breakdown** straight into Video Studio. |
| `save_screenshot_brief` | **Write** | Saves a **6-frame App Store (6.9"/6.5") or Play screenshot set** in Screenshot Studio. |
| `get_workspace_results` | Read | Returns latest ASO score, asset counts, recent views/installs, and saved marketing memory. |

Full parameter schemas live in [`docs/TOOLS.md`](./docs/TOOLS.md).

---

## Terminal CLI

```bash
# Offline iOS 30/30/100 check
npx -y @traqt/mcp validate --title "Kozy: Breathing Timer" --subtitle "Quiet anxiety in 90s" --keywords "calm,sleep,stress"

# Offline Google Play 30/80/4000 & policy check
npx -y @traqt/mcp validate-android --title "Kozy: Breathing Timer" --short "Quiet anxiety in 90 seconds with guided breathing."

# Offline App Review pre-flight scan on your local mobile repo
npx -y @traqt/mcp preflight ./my-expo-app --platform ios

# Live App Store / Google Play audit & competitor mining
npx -y @traqt/mcp audit "https://apps.apple.com/us/app/strava-run-bike-hike/id426826309" --country us
npx -y @traqt/mcp mine "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"
```

See [`docs/CLI.md`](./docs/CLI.md) for all commands and CI recipes.

---

## Documentation

- [Tool Reference (`docs/TOOLS.md`)](./docs/TOOLS.md)
- [CLI & CI Cookbook (`docs/CLI.md`)](./docs/CLI.md)
- [Authentication & Scoped Keys (`docs/AUTHENTICATION.md`)](./docs/AUTHENTICATION.md)
- [Open-Core Architecture (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)
- [Changelog (`CHANGELOG.md`)](./CHANGELOG.md) · [Contributing (`CONTRIBUTING.md`)](./CONTRIBUTING.md) · [Security (`SECURITY.md`)](./SECURITY.md)

---

## Development & Testing

```bash
npm install
npm run typecheck
npm test
```

- **Setup & Scoped API Keys:** [https://traqt.net/mcp](https://traqt.net/mcp)
- **Hosted Streamable HTTP Endpoint:** `https://traqt.net/api/mcp`
- **Official MCP Registry ID:** `io.github.traqt/traqt-mcp`
