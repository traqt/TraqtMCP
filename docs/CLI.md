# CLI Reference & CI Cookbook

Run Traqt directly from your terminal or CI pipeline with zero global installation (`npx -y @traqt/mcp`).

## Commands

```bash
# Start local stdio MCP server (used automatically by Claude Code, Cursor, Codex)
npx -y @traqt/mcp

# Offline iOS 30/30/100 check (exits non-zero on failure — ideal for CI)
npx -y @traqt/mcp validate \
  --title "Kozy: Breathing Timer" \
  --subtitle "Quiet anxiety in 90s" \
  --keywords "calm,sleep,stress,panic,relief"

# Offline Google Play 30/80/4000 & policy check
npx -y @traqt/mcp validate-android \
  --title "Kozy: Breathing Timer" \
  --short "Quiet anxiety in 90 seconds with a simple guided breathing ring."

# Offline Apple App Review & Play pre-flight scan on a local app repo
npx -y @traqt/mcp preflight ./my-expo-app --platform ios

# Live App Store / Google Play audit (free, no key needed)
npx -y @traqt/mcp audit "https://apps.apple.com/us/app/strava-run-bike-hike/id426826309" --country us

# Mine competitor friction & 5 cold-stranger TikTok hooks
npx -y @traqt/mcp mine "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"

# Draft a 5-slide TikTok carousel + 15s UGC script
npx -y @traqt/mcp draft "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"

# Pull curated & verified TikTok UGC hooks
npx -y @traqt/mcp hooks --category consumer --format both

# List apps in your Traqt workspace (uses TRAQT_API_KEY)
TRAQT_API_KEY=traqt_mcp_YOUR_KEY npx -y @traqt/mcp apps
```

## Using in GitHub Actions

See [`examples/github-action-aso-check.yml`](../examples/github-action-aso-check.yml) to fail pull requests automatically whenever iOS or Android store metadata exceeds platform character limits.
