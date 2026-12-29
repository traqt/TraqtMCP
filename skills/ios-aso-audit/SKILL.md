---
name: ios-aso-audit
description: Audit an iOS App Store listing, validate Apple 30/30/100 character limits, remove duplicate keywords and stop words, and save a 6-frame App Store screenshot brief to Traqt.
---

# iOS App Store ASO Audit Skill

Use this skill before every iOS release or whenever a founder wants better App Store search rankings and conversion.

## Steps
1. If the app is already live on the App Store, call `audit_app_store_listing` with the public `apps.apple.com` URL and target storefront country (default `us`).
2. Run `validate_ios_metadata` on the current or proposed App Name (<= 30 chars), Subtitle (<= 30 chars), and comma-separated Keywords field (<= 100 chars, no spaces after commas).
3. Eliminate duplicate words already present in the Title or Subtitle, remove wasted stop words (`app`, `free`, `best`), and maximize every remaining character with high-intent search phrases.
4. Run `check_app_store_readiness` against the local iOS/Expo repository (when available) to catch Apple Guideline 4.8 (Sign in with Apple), 5.1.1(v) (account deletion), and ITMS-91053 (`PrivacyInfo.xcprivacy`) blockers before submitting.
5. If a scoped `TRAQT_API_KEY` is configured, call `save_screenshot_brief` (`storeTarget: "ios_69"`) to save a 6-frame App Store screenshot set directly into Screenshot Studio (0 credits spent).
