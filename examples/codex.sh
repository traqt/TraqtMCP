#!/usr/bin/env bash
# Add Traqt MCP to OpenAI Codex CLI (local stdio with offline + live + workspace tools)
codex mcp add traqt -- npx -y @traqt/mcp

# Or run one-off commands directly:
# npx -y @traqt/mcp preflight ./my-app --platform ios
# npx -y @traqt/mcp audit "https://apps.apple.com/us/app/strava-run-bike-hike/id426826309"
