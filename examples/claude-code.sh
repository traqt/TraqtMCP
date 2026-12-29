#!/usr/bin/env bash
# Option A: Hosted Streamable HTTP (recommended, zero local install)
claude mcp add --transport http traqt https://traqt.net/api/mcp

# Option B: Hosted Streamable HTTP with scoped workspace API key
# claude mcp add --transport http traqt https://traqt.net/api/mcp \
#   --header "Authorization: Bearer traqt_mcp_YOUR_KEY"

# Option C: Local stdio (includes offline iOS/Android/App Review validators)
# claude mcp add traqt -- npx -y @traqt/mcp
