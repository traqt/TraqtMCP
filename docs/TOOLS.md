# TraqtMCP Tool Reference (12 Tools)

`@traqt/mcp` exposes 12 tools across three tiers: **3 Offline Local Validators**, **4 Free Public Intelligence Tools**, and **5 Authenticated Workspace Write Tools**.

---

## 1. Offline Local Tools (Zero Auth, Zero Network)

### `validate_ios_metadata`
Checks Apple App Store Connect 30/30/100 character limits, duplicate words across fields, spaces after commas, and wasted stop words (`app`, `free`, `best`), and returns a cleaned keyword field.
- **Inputs:** `title` (required), `subtitle?`, `keywords?`

### `validate_android_metadata`
Checks Google Play 30-char title, 80-char short description, and 4000-char full description limits. Flags policy-violating promotional phrases (`#1`, `best app`, `free download`), title emojis, ALL-CAPS shouting, and keyword stuffing (> 4.5% density).
- **Inputs:** `title` (required), `shortDescription?`, `fullDescription?`

### `check_app_store_readiness`
Pre-flight Apple App Review & Google Play rejection scanner. Checks Guideline 4.8 (Sign in with Apple), 5.1.1(v) (in-app account deletion), ITMS-91053 (`PrivacyInfo.xcprivacy`), 3.1.2 (subscription disclosures), and optionally scans a local Expo/React Native/iOS/Android directory read-only for `app.json`, `Info.plist`, `PrivacyInfo.xcprivacy`, and `AndroidManifest.xml` traps.
- **Inputs:** `projectPath?`, `platform?` (`ios` | `android` | `both`), `hasSubscriptions?`, `hasThirdPartyLogin?`, `hasSignInWithApple?`, `hasAccountCreation?`, `hasAccountDeletion?`, `hasPrivacyPolicyUrl?`, `hasPrivacyManifest?`

---

## 2. Free Public Tools (Zero Auth, Powered by `https://traqt.net/api/mcp`)

### `audit_app_store_listing`
Scores any live Apple App Store or Google Play URL from **A to F (0–100)** across metadata, screenshots, ratings, and review sentiment, returning a shareable scorecard permalink.
- **Inputs:** `storeUrl` (required), `country?` (2-letter storefront code, e.g. `us`, `gb`, `ca`)

### `mine_competitor_reviews`
Analyzes a competitor's live store listing to surface top user friction themes, a challenger positioning angle, and 5 cold-stranger TikTok hooks.
- **Inputs:** `storeUrl` (required)

### `draft_tiktok_carousel_and_ugc`
Reads any live App Store or Play Store URL and returns a 5-slide TikTok photo carousel copy deck, a 15-second UGC video script with scene timing, and a founder launch post.
- **Inputs:** `storeUrl` (required)

### `get_tiktok_ugc_hooks`
Returns verified 2026 consumer app TikTok carousel and 15-second UGC hook templates filtered by category and format.
- **Inputs:** `category?` (`all` | `consumer` | `productivity` | `fitness` | `ai` | `finance`), `format?` (`both` | `carousel` | `ugc_video`)

---

## 3. Authenticated Workspace Tools (`Authorization: Bearer traqt_mcp_...` or `TRAQT_API_KEY`)

All write tools create editable drafts inside your Traqt workspace and spend **0 credits**.

| Tool | Inputs | Output |
| :--- | :--- | :--- |
| `list_workspace_apps` | *(none)* | Lists workspace apps, `appId`, latest ASO score, asset counts, and credits |
| `save_slideshow_draft` | `angle` (req), `appId?`, `title?`, `hook?`, `format?` | Saves a 6-slide carousel draft in Slideshow Studio with edit URL |
| `save_ugc_brief` | `angle` (req), `appId?`, `title?`, `hook?`, `platform?`, `lengthSeconds?` | Saves a 10–30s UGC script & scene brief in Video Studio |
| `save_screenshot_brief` | `appId?`, `name?`, `storeTarget?`, `theme?`, `angle?` | Saves a 6-frame iOS 6.9"/6.5" or Android screenshot set in Screenshot Studio |
| `get_workspace_results` | `appId?` | Returns ASO score, asset counts, content log metrics, and saved growth memory |
