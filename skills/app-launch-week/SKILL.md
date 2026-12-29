---
name: app-launch-week
description: Execute a structured 7-day mobile app launch sprint from inside Claude Code, Cursor, or Codex — pre-flight review checks, ASO metadata, screenshots, competitor hooks, and first-week TikTok drafts.
---

# Mobile App Launch Week Skill

Use this skill when a founder says "I'm launching my app this week" or "get me installs for my app".

## 4-Step Launch Sprint
1. **Pre-flight & Store Metadata (Day 1):** Run `check_app_store_readiness` on the project folder, plus `validate_ios_metadata` and/or `validate_android_metadata` so the build passes review on the first try and wastes zero indexed keyword characters.
2. **Live Store & Competitor Audit (Day 2):** Run `audit_app_store_listing` on the app (if live) and `mine_competitor_reviews` on 2 direct competitors to lock in the sharpest positioning angle.
3. **Store Visuals (Day 3):** If `TRAQT_API_KEY` is connected, run `save_screenshot_brief` to create a 6-frame App Store (6.9") or Google Play screenshot set in Screenshot Studio (0 credits).
4. **First-Week Content Batch (Days 4–7):** Run `get_tiktok_ugc_hooks` and save 2 carousel drafts (`save_slideshow_draft`) + 1 short-form UGC brief (`save_ugc_brief`) into Traqt Studio so the founder reviews and publishes on their own schedule.
