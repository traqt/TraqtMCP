---
name: competitor-review-mining
description: Mine a competitor's public Apple App Store or Google Play listing for user friction themes, positioning gaps, and 5 cold-stranger TikTok hooks.
---

# Competitor Review Mining Skill

Use this skill when a founder wants to position their app against established category leaders or find proven pain-point hooks for TikTok and Reels.

## Steps
1. Ask for 1–3 competitor App Store or Google Play URLs (or use the URLs already in the prompt).
2. Call `mine_competitor_reviews` on each competitor URL.
3. Group recurring user friction (paywall traps, bloated onboarding, missing features, crashes, slow workflows) into a clear challenger angle for the founder's app.
4. Select the strongest cold-stranger hook from the returned list and, when authenticated with `TRAQT_API_KEY`, save a ready-to-edit carousel or video brief directly to Traqt via `save_slideshow_draft` or `save_ugc_brief` (0 credits spent).
