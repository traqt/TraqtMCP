---
name: tiktok-app-carousel
description: Turn any mobile app into a 6-slide natural-daylight TikTok photo carousel draft using verified 2026 consumer app hooks and save it to Traqt Slideshow Studio.
---

# TikTok App Carousel Skill

Use this skill when a founder asks for organic TikTok / Instagram carousel ideas or scripts that drive real mobile app installs.

## Steps
1. Call `get_tiktok_ugc_hooks` filtered to the app's category (`consumer`, `productivity`, `fitness`, `ai`, `finance`) and `format: "carousel"`.
2. If the app is live, call `draft_tiktok_carousel_and_ugc` on the store URL to pull live context and generate a 5-slide draft + 15s UGC companion script.
3. Keep slide copy casual, lowercase, first-person, and specific — avoid ad-sounding jargon. Introduce the app naturally on slide 4–5 as the tool that solved the problem.
4. If the founder has connected a scoped Traqt API key, call `list_workspace_apps` and `save_slideshow_draft` to save the full 6-slide draft directly into Slideshow Studio (0 image credits spent until the founder chooses to render).
