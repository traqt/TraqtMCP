---
name: traqt-app-marketing
description: Use Traqt MCP to audit iOS/Android App Store listings, mine competitor 1-star reviews, draft and save TikTok slideshows, 15s UGC video briefs, and 6-frame App Store screenshot sets directly into your Traqt workspace.
---

# Traqt App Marketing Skill

Use this skill whenever the user asks to market, launch, audit, or grow an iOS or Android mobile app.

## Remote MCP Connection
- Endpoint: `https://traqt.net/api/mcp` (Streamable HTTP, JSON-RPC 2.0)
- Free public tools work with zero authentication.
- Workspace write tools unlock when you send `Authorization: Bearer traqt_mcp_...` (generate a free scoped key at https://traqt.net/mcp).

## Available Tools (10 Total)

### Free Public Tools (No API Key Required)
1. `audit_app_store_listing` — Live A–F App Store / Google Play audit with shareable scorecard URL.
2. `mine_competitor_reviews` — Mine competitor friction themes and generate 5 cold-stranger TikTok hooks.
3. `draft_tiktok_carousel_and_ugc` — Draft a 5-slide TikTok carousel, 15s UGC script, and launch post from any store URL.
4. `get_tiktok_ugc_hooks` — Pull live winning consumer app hooks by category and format.
5. `validate_ios_metadata` — Check Apple 30/30/100 character limits, duplicates, and stop words.

### Authenticated Workspace Tools (Scoped `traqt_mcp_...` Key)
6. `list_workspace_apps` — List apps, ASO scores, asset counts, and remaining credits.
7. `save_slideshow_draft` — Save a 6-slide TikTok carousel draft directly into Slideshow Studio (0 credits spent).
8. `save_ugc_brief` — Save a 15s/30s UGC video brief directly into Video Studio (0 credits spent).
9. `save_screenshot_brief` — Generate and save a 6-frame App Store/Play screenshot set in Screenshot Studio (0 credits spent).
10. `get_workspace_results` — Inspect recent ASO score, views, installs, and saved growth memory.

## Default Workflow
1. If the user provides an App Store or Google Play link, run `audit_app_store_listing` and `mine_competitor_reviews` first.
2. If the user has connected a Traqt API key, call `list_workspace_apps` to get their `appId`, then save actionable drafts directly into their workspace with `save_slideshow_draft`, `save_ugc_brief`, or `save_screenshot_brief`.
3. Never fabricate metrics or store ratings; rely on the live tool output.
