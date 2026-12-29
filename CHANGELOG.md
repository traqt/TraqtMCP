# Changelog

All notable changes to `@traqt/mcp` (`github.com/traqt/TraqtMCP`) are documented here.

## [2.1.0] - 2026-12-29

### Added
- **Offline Google Play validator (`validate_android_metadata` + `traqt-mcp validate-android`):** Checks Google Play 30/80/4000 limits, flags policy-violating promotional phrases and title emojis, and reports top indexed keyword density.
- **Offline App Review pre-flight checker (`check_app_store_readiness` + `traqt-mcp preflight`):** Checks Apple Guideline 4.8 (Sign in with Apple), 5.1.1(v) (in-app account deletion), ITMS-91053 (`PrivacyInfo.xcprivacy`), 3.1.2 (subscription disclosures), and optional read-only scans of local Expo/iOS/Android directories.
- **Claude Code Plugin manifest:** Added `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`.
- **Expanded Agent Skill pack:** Added focused skills for `ios-aso-audit`, `competitor-review-mining`, `tiktok-app-carousel`, and `app-launch-week`.
- **Drop-in editor configs & CI recipes:** Added `examples/` for Claude Code, Cursor (MCP + `.mdc` rule), Codex, Claude Desktop, VS Code, and GitHub Actions ASO validation.
- **Full docs & CI:** Added `docs/` (`TOOLS.md`, `CLI.md`, `AUTHENTICATION.md`, `ARCHITECTURE.md`) and GitHub Actions CI across Node 18, 20, and 22.

## [2.0.0] - 2026-12-29

### Added
- Full v2.0.0 parity between local stdio (`npx -y @traqt/mcp`) and hosted Streamable HTTP (`https://traqt.net/api/mcp`).
- Added `mine_competitor_reviews` and 5 write-capable workspace tools via `TRAQT_API_KEY` (`list_workspace_apps`, `save_slideshow_draft`, `save_ugc_brief`, `save_screenshot_brief`, `get_workspace_results`).
- Added MCP protocol `2025-06-18` support, tool titles/annotations, and `mine` / `apps` CLI subcommands.
- Added auto-playing promo animation and 1080p HD demo video.

## [1.0.1] - 2026-12-13

### Added
- Initial release with `audit_app_store_listing`, `draft_tiktok_carousel_and_ugc`, `get_tiktok_ugc_hooks`, and offline `validate_ios_metadata`.
