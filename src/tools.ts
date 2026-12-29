import {
  buildTraqtAuditUrl,
  buildTraqtStudioUrl,
  callRemoteMcpTool,
  fetchInstantDrop,
  fetchPublicAudit,
  fetchPublicLeaderboard,
  getTraqtBaseUrl,
} from "./api.js";
import type { IosMetadataValidation } from "./types.js";
import {
  formatAndroidValidationMarkdown,
  validateAndroidMetadata,
} from "./validators/android.js";
import {
  checkAppStoreReadiness,
  formatReadinessMarkdown,
} from "./validators/readiness.js";

export type HookCategory = "all" | "consumer" | "productivity" | "fitness" | "ai" | "finance";
export type HookFormat = "both" | "carousel" | "ugc_video";

interface CuratedHookFormula {
  id: string;
  category: Exclude<HookCategory, "all">;
  format: Exclude<HookFormat, "both">;
  name: string;
  slide1OrOpening: string;
  structure: string;
  whyItWorks: string;
}

const CURATED_HOOKS: CuratedHookFormula[] = [
  {
    id: "confession-ugc",
    category: "consumer",
    format: "ugc_video",
    name: "Honest Daily Confession (15s UGC)",
    slide1OrOpening:
      '"I wasted $140/mo on takeout because I hated meal planning — until I tried this app that scans my fridge in 4 seconds."',
    structure:
      "0–3s handheld face-to-camera confession → 3–10s real screen recording of the app solving the problem in one tap → 10–15s finished result + 'search [App] on the App Store'",
    whyItWorks: "Feels like a friend sharing a genuine find instead of an ad.",
  },
  {
    id: "numbered-tips-carousel",
    category: "productivity",
    format: "carousel",
    name: "3–5 Numbered Fixes (6-Slide TikTok Carousel)",
    slide1OrOpening: '"3 tiny habits that finally stopped my 2pm brain fog"',
    structure:
      "Slide 1: Warm natural-daylight lifestyle photo + short hook (<=12 words) → Slides 2–3: Real relatable tips → Slides 4–5: Your real app screenshot solving tip #3 → Slide 6: Soft App Store name callout",
    whyItWorks: "Viewers swipe at their own pace, driving high dwell time and saves without needing a presenter on camera.",
  },
  {
    id: "pov-hand-ugc",
    category: "ai",
    format: "ugc_video",
    name: "POV Hand Holding Phone (12s No-Face UGC)",
    slide1OrOpening: '"POV: you stopped typing calories by hand"',
    structure:
      "Over-the-shoulder daylight shot of a hand holding an iPhone at a desk or cafe → thumb taps one button → instant satisfying result pops up on screen",
    whyItWorks: "Zero camera shyness and instant proof that the app actually works.",
  },
  {
    id: "reddit-proof-ugc",
    category: "fitness",
    format: "ugc_video",
    name: "Reddit / Review Proof Reaction (15s UGC)",
    slide1OrOpening:
      '"Someone on Reddit asked for a workout logger with zero ads or bloated menus — here is what I switched to."',
    structure:
      "0–3s react over a real Reddit question or 5-star review → 3–11s live phone walkthrough → 11–15s clear app name callout",
    whyItWorks: "Borrows third-party credibility in the very first frame.",
  },
  {
    id: "old-way-vs-new-carousel",
    category: "finance",
    format: "carousel",
    name: "Old Messy Way vs. One Tap (5-Slide Carousel)",
    slide1OrOpening: '"Why I finally deleted my budget spreadsheet"',
    structure:
      "Slide 1: Relatable frustration → Slide 2: The messy old workflow → Slides 3–4: Clean real app screenshots showing the 10-second fix → Slide 5: 'Search [App] on iOS & Android'",
    whyItWorks: "Visual contrast makes the value obvious even when muted.",
  },
];

const APPLE_STOP_WORDS = new Set([
  "app",
  "apps",
  "free",
  "best",
  "new",
  "iphone",
  "ipad",
  "ios",
  "apple",
  "the",
  "and",
  "for",
  "with",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function validateIosMetadata(input: {
  title: string;
  subtitle?: string;
  keywords?: string;
}): IosMetadataValidation {
  const title = input.title.trim();
  const subtitle = (input.subtitle ?? "").trim();
  const keywords = (input.keywords ?? "").trim();

  const issues: string[] = [];
  const suggestions: string[] = [];

  if (title.length === 0) {
    issues.push("Title is empty.");
  } else if (title.length > 30) {
    issues.push(`Title is ${title.length} chars (exceeds Apple's 30-char limit by ${title.length - 30}).`);
  } else if (title.length < 18) {
    suggestions.push(
      `Title only uses ${title.length}/30 chars — pair your brand name with 1–2 high-intent search words.`,
    );
  }

  if (subtitle.length > 30) {
    issues.push(
      `Subtitle is ${subtitle.length} chars (exceeds Apple's 30-char limit by ${subtitle.length - 30}).`,
    );
  } else if (subtitle.length === 0) {
    suggestions.push("Subtitle is empty — use up to 30 chars for a clear benefit + secondary keyword.");
  } else if (subtitle.length < 18) {
    suggestions.push(`Subtitle only uses ${subtitle.length}/30 chars — you have ${30 - subtitle.length} unused chars.`);
  }

  if (keywords.length > 100) {
    issues.push(
      `Keyword field is ${keywords.length} chars (exceeds Apple's 100-char limit by ${keywords.length - 100}).`,
    );
  }

  if (/,\s+/.test(keywords)) {
    issues.push("Spaces detected after commas in keyword field — remove spaces to save characters.");
  }

  const titleWords = new Set(tokenize(title));
  const subtitleWords = new Set(tokenize(subtitle));

  const repeatedInSubtitle = [...subtitleWords].filter((w) => titleWords.has(w) && w.length > 2);
  if (repeatedInSubtitle.length > 0) {
    issues.push(
      `Subtitle repeats word(s) already in Title: ${repeatedInSubtitle.join(", ")} (Apple indexes both together).`,
    );
  }

  const rawKeywordTerms = keywords
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  const seenKeywords = new Set<string>();
  const duplicateKeywords: string[] = [];
  const repeatedFromHead: string[] = [];
  const stopWordsUsed: string[] = [];
  const cleanedTerms: string[] = [];

  for (const term of rawKeywordTerms) {
    if (seenKeywords.has(term)) {
      duplicateKeywords.push(term);
      continue;
    }
    seenKeywords.add(term);

    if (APPLE_STOP_WORDS.has(term)) {
      stopWordsUsed.push(term);
      continue;
    }

    if (titleWords.has(term) || subtitleWords.has(term)) {
      repeatedFromHead.push(term);
      continue;
    }

    cleanedTerms.push(term);
  }

  if (duplicateKeywords.length > 0) {
    issues.push(`Duplicate terms in keyword field: ${duplicateKeywords.join(", ")}.`);
  }
  if (repeatedFromHead.length > 0) {
    issues.push(
      `Keyword field repeats words already indexed from Title/Subtitle: ${repeatedFromHead.join(", ")}.`,
    );
  }
  if (stopWordsUsed.length > 0) {
    issues.push(
      `Wasted stop words in keyword field (Apple ignores or auto-indexes these): ${stopWordsUsed.join(", ")}.`,
    );
  }

  const optimizedKeywords = cleanedTerms.join(",").slice(0, 100);
  if (keywords.length > 0 && keywords.length < 85 && issues.length === 0) {
    suggestions.push(
      `Keyword field uses ${keywords.length}/100 chars — you still have ${100 - keywords.length} chars for long-tail singular keywords.`,
    );
  }

  return {
    valid: issues.length === 0,
    title: {
      value: title,
      length: title.length,
      limit: 30,
      remaining: 30 - title.length,
      ok: title.length > 0 && title.length <= 30,
    },
    subtitle: {
      value: subtitle,
      length: subtitle.length,
      limit: 30,
      remaining: 30 - subtitle.length,
      ok: subtitle.length <= 30,
    },
    keywords: {
      value: keywords,
      length: keywords.length,
      limit: 100,
      remaining: 100 - keywords.length,
      ok: keywords.length <= 100,
    },
    issues,
    suggestions,
    optimizedKeywords,
  };
}

export function formatValidationMarkdown(res: IosMetadataValidation): string {
  const lines: string[] = [
    `# iOS App Store Metadata Check — ${res.valid ? "PASS" : "NEEDS FIXES"}`,
    "",
    `- **Title**: ${res.title.length}/30 chars (${res.title.ok ? "ok" : "over limit"}) — \`${res.title.value || "(empty)"}\``,
    `- **Subtitle**: ${res.subtitle.length}/30 chars (${res.subtitle.ok ? "ok" : "over limit"}) — \`${res.subtitle.value || "(empty)"}\``,
    `- **Keywords**: ${res.keywords.length}/100 chars (${res.keywords.ok ? "ok" : "over limit"})`,
  ];

  if (res.issues.length > 0) {
    lines.push("", "## Issues to Fix");
    for (const issue of res.issues) lines.push(`- ${issue}`);
  }

  if (res.suggestions.length > 0) {
    lines.push("", "## Suggestions");
    for (const sug of res.suggestions) lines.push(`- ${sug}`);
  }

  if (res.optimizedKeywords) {
    lines.push(
      "",
      "## Cleaned Keyword Field (Ready to Paste into App Store Connect)",
      "```",
      res.optimizedKeywords,
      "```",
      `(${res.optimizedKeywords.length}/100 chars)`,
    );
  }

  lines.push(
    "",
    `Run a full 10-factor live App Store audit free: ${getTraqtBaseUrl()}/audit?utm_source=mcp`,
  );

  return lines.join("\n");
}

export async function runDraftCarouselAndUgc(
  storeUrl: string,
  source: "mcp" | "cli" = "mcp",
): Promise<string> {
  const data = await fetchInstantDrop(storeUrl);
  const studioUrl = buildTraqtStudioUrl(data.app.canonicalUrl || storeUrl, source);
  const storeName = data.app.store === "android" ? "Google Play" : "App Store";

  const lines: string[] = [
    `# TikTok Carousel & UGC Ad Drafts for ${data.app.name}`,
    `Store: ${storeName} · Category: ${data.app.category}`,
    "",
  ];

  for (const item of data.items) {
    if (item.kind === "slideshow") {
      lines.push(`## 1. TikTok Photo Carousel — ${item.title}`);
      lines.push(`**Opening Hook:** ${item.hook}`);
      if (item.rationale) lines.push(`**Why it works:** ${item.rationale}`);
      lines.push("", "### Slide-by-Slide Copy");
      item.slides.forEach((s, idx) => {
        lines.push(`${idx + 1}. ${s.text}`);
      });
      lines.push("", `**Caption:** ${item.caption}`);
      if (item.hashtags.length > 0) {
        lines.push(`**Hashtags:** ${item.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}`);
      }
      lines.push("");
    } else if (item.kind === "video_script") {
      lines.push(`## 2. 15-Second UGC Video Ad Script — ${item.title}`);
      lines.push(`**Hook:** ${item.hook}`);
      if (item.rationale) lines.push(`**Why it works:** ${item.rationale}`);
      lines.push("", "### Scene Breakdown");
      item.scenes.forEach((sc, idx) => {
        lines.push(
          `${idx + 1}. **(${sc.durationSec}s)** On-screen: "${sc.onScreenText}" | Spoken: "${sc.voiceover}"`,
        );
      });
      lines.push("", `**Caption:** ${item.caption}`);
      lines.push("");
    } else {
      lines.push(`## 3. Founder Launch / X Post — ${item.title}`);
      lines.push(item.caption);
      lines.push("");
    }
  }

  lines.push(
    "---",
    "### Ready to Render the Actual Visuals & Video?",
    "Text drafts are ready above. Open this app in **Traqt** to render 2K natural-daylight TikTok carousel slides with your real app screenshots, generate the locked-presenter AI UGC video, or launch a pay-per-view creator bounty:",
    `→ ${studioUrl}`,
  );

  return lines.join("\n");
}

export async function runAuditAppStore(
  storeUrl: string,
  country?: string,
  source: "mcp" | "cli" = "mcp",
): Promise<string> {
  const data = await fetchPublicAudit(storeUrl, country);
  const auditUrl = buildTraqtAuditUrl(data.slug, source);
  const studioUrl = buildTraqtStudioUrl(data.app.canonicalUrl || storeUrl, source);
  const storeName = data.app.store === "android" ? "Google Play" : "App Store";

  const lines: string[] = [
    `# App Store Audit: ${data.app.name} — Grade ${data.overallGrade} (${data.overallScore}/100)`,
    `Store: ${storeName} (${data.app.country.toUpperCase()}) · Category: ${data.app.category}`,
  ];

  if (typeof data.app.rating === "number" && typeof data.app.ratingCount === "number") {
    lines.push(
      `Rating: ${data.app.rating.toFixed(1)}★ (${data.app.ratingCount.toLocaleString()} ratings) · Screenshots: ${data.app.screenshotCount ?? 0}`,
    );
  }

  lines.push("", `**Verdict:** ${data.verdict}`, "", "## Category Breakdown");
  for (const cat of data.categories) {
    lines.push(`- **${cat.label}**: ${cat.grade} (${cat.score}/100) — ${cat.summary}`);
  }

  if (data.topFixes && data.topFixes.length > 0) {
    lines.push("", "## Highest-Impact Fixes");
    data.topFixes.forEach((fix, idx) => {
      lines.push(`${idx + 1}. ${fix}`);
    });
  }

  if (data.reviewSentiment?.themes && data.reviewSentiment.themes.length > 0) {
    lines.push("", "## Recent User Review Themes");
    for (const t of data.reviewSentiment.themes.slice(0, 5)) {
      lines.push(`- **${t.theme}**${t.sentiment ? ` (${t.sentiment})` : ""}${t.quote ? `: "${t.quote}"` : ""}`);
    }
  }

  lines.push(
    "",
    "---",
    `- **Shareable Visual Scorecard (PNG + Web):** ${auditUrl}`,
    `- **Generate TikTok Carousels & AI UGC Ads for ${data.app.name}:** ${studioUrl}`,
  );

  return lines.join("\n");
}

export async function runGetTikTokUgcHooks(input: {
  category?: HookCategory;
  format?: HookFormat;
}): Promise<string> {
  const category = input.category ?? "all";
  const format = input.format ?? "both";

  const lines: string[] = [
    `# Proven TikTok Carousel & UGC Video Hooks for Mobile Apps (${category})`,
    "",
  ];

  try {
    const lb = await fetchPublicLeaderboard(category);
    const liveHooks = lb.entries
      .filter((e) => e.topHook || (Array.isArray(e.hooks) && e.hooks.length > 0))
      .slice(0, 5);
    if (liveHooks.length > 0) {
      lines.push("## Live Verified Leaderboard Hooks (traqt.net/top)");
      for (const entry of liveHooks) {
        const name = entry.appName || entry.name || "Verified App";
        const hook = entry.topHook || entry.hooks?.[0] || "";
        const mrr = typeof entry.mrrUsd === "number" ? ` · $${entry.mrrUsd.toLocaleString()}/mo MRR` : "";
        lines.push(`- **${name}** (${entry.category || "App"}${mrr}): "${hook}"`);
      }
      lines.push("");
    }
  } catch {
    // Graceful fallback to curated Traqt formulas when offline or leaderboard unavailable
  }

  const filtered = CURATED_HOOKS.filter((h) => {
    const catOk = category === "all" || h.category === category;
    const fmtOk = format === "both" || h.format === format;
    return catOk && fmtOk;
  });

  const hooksToShow = filtered.length > 0 ? filtered : CURATED_HOOKS;
  lines.push("## Battle-Tested 2026 App Hook Formulas");
  for (const h of hooksToShow) {
    lines.push(
      `### ${h.name}`,
      `- **Opening / Slide 1:** ${h.slide1OrOpening}`,
      `- **Structure:** ${h.structure}`,
      `- **Why it converts:** ${h.whyItWorks}`,
      "",
    );
  }

  lines.push(
    "---",
    `Render 9:16 TikTok slideshows and AI UGC videos with your real app screenshots at ${getTraqtBaseUrl()}/?utm_source=mcp`,
  );

  return lines.join("\n");
}

export const MCP_TOOLS = [
  {
    name: "draft_tiktok_carousel_and_ugc",
    title: "Draft TikTok Carousel & UGC Script",
    description:
      "Reads a public Apple App Store or Google Play listing and returns text-only marketing drafts: a 5-slide TikTok photo carousel copy deck, a 15-second UGC video script with scene timing, and a short founder launch post.",
    annotations: {
      title: "Draft TikTok Carousel & UGC Script",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        storeUrl: {
          type: "string",
          description:
            "Public Apple App Store URL (apps.apple.com/...) or Google Play Store URL (play.google.com/store/apps/details?id=...).",
        },
      },
      required: ["storeUrl"],
      additionalProperties: false,
    },
  },
  {
    name: "get_tiktok_ugc_hooks",
    title: "Get TikTok & UGC App Hooks",
    description:
      "Returns mobile app TikTok carousel and 15-second UGC video hook formulas, combining live verified hooks from Traqt's public /top leaderboard with curated structural templates filtered by category and format.",
    annotations: {
      title: "Get TikTok & UGC App Hooks",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["all", "consumer", "productivity", "fitness", "ai", "finance"],
          description: "Optional app category filter (defaults to 'all').",
        },
        format: {
          type: "string",
          enum: ["both", "carousel", "ugc_video"],
          description: "Filter by TikTok photo carousel or 15-second UGC video format (defaults to 'both').",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "audit_app_store_listing",
    title: "Audit App Store Listing",
    description:
      "Runs a live App Store or Google Play ASO audit on a public app URL. Evaluates title, subtitle, keyword gaps, screenshot coverage, and recent user review sentiment, and returns a grade, category scores, top fixes, and scorecard URL.",
    annotations: {
      title: "Audit App Store Listing",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        storeUrl: {
          type: "string",
          description: "Public Apple App Store URL or Google Play Store URL.",
        },
        country: {
          type: "string",
          description: "Optional 2-letter storefront country code such as 'us', 'gb', or 'ca'.",
        },
      },
      required: ["storeUrl"],
      additionalProperties: false,
    },
  },
  {
    name: "validate_ios_metadata",
    title: "Validate iOS App Store Metadata",
    description:
      "Validates iOS App Store Connect metadata against Apple's 30-character title, 30-character subtitle, and 100-character keyword field limits. Detects duplicate words, spaces after commas, and wasted stop words, and outputs a cleaned keyword string.",
    annotations: {
      title: "Validate iOS App Store Metadata",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "iOS App Name (max 30 characters)." },
        subtitle: { type: "string", description: "iOS Subtitle (max 30 characters)." },
        keywords: {
          type: "string",
          description: "Comma-separated iOS keyword field (max 100 characters, no spaces).",
        },
      },
      required: ["title"],
      additionalProperties: false,
    },
  },
  {
    name: "validate_android_metadata",
    title: "Validate Google Play Metadata",
    description:
      "Validates Google Play Store metadata offline against Google's 30-char title, 80-char short description, and 4000-char full description limits. Flags policy-violating promotional claims, emojis in titles, and keyword stuffing.",
    annotations: {
      title: "Validate Google Play Metadata",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Google Play App Name (max 30 characters)." },
        shortDescription: {
          type: "string",
          description: "Google Play Short Description (max 80 characters).",
        },
        fullDescription: {
          type: "string",
          description: "Google Play Full Description (max 4000 characters).",
        },
      },
      required: ["title"],
      additionalProperties: false,
    },
  },
  {
    name: "check_app_store_readiness",
    title: "Check App Review Submission Readiness",
    description:
      "Runs an offline Apple App Review & Google Play pre-flight checklist (Sign in with Apple 4.8, in-app account deletion 5.1.1(v), PrivacyInfo.xcprivacy ITMS-91053, subscription disclosures 3.1.2, and optional read-only scan of a local project directory).",
    annotations: {
      title: "Check App Review Submission Readiness",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        projectPath: {
          type: "string",
          description: "Optional local path to an Expo, React Native, iOS, or Android project folder to scan read-only.",
        },
        platform: {
          type: "string",
          enum: ["ios", "android", "both"],
          description: "Target store platform (defaults to 'both').",
        },
        hasSubscriptions: { type: "boolean", description: "Whether the app sells auto-renewable subscriptions." },
        hasThirdPartyLogin: { type: "boolean", description: "Whether the app offers Google/Facebook/social login." },
        hasSignInWithApple: { type: "boolean", description: "Whether Sign in with Apple is implemented." },
        hasAccountCreation: { type: "boolean", description: "Whether users can create accounts in the app." },
        hasAccountDeletion: { type: "boolean", description: "Whether users can delete their account inside the app." },
        hasPrivacyPolicyUrl: { type: "boolean", description: "Whether a live Privacy Policy URL is linked." },
        hasPrivacyManifest: { type: "boolean", description: "Whether PrivacyInfo.xcprivacy is configured." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "mine_competitor_reviews",
    title: "Mine Competitor Reviews & Hooks",
    description:
      "Analyzes a competitor's public Apple App Store or Google Play listing to uncover top user friction themes, a challenger positioning angle, and 5 cold-stranger TikTok hooks.",
    annotations: {
      title: "Mine Competitor Reviews & Hooks",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        storeUrl: {
          type: "string",
          description:
            "Public Apple App Store URL (apps.apple.com/...) or Google Play URL (play.google.com/store/apps/details?id=...) of a competitor app.",
        },
      },
      required: ["storeUrl"],
      additionalProperties: false,
    },
  },
  {
    name: "list_workspace_apps",
    title: "List Traqt Workspace Apps",
    description:
      "Requires TRAQT_API_KEY (traqt_mcp_...). Lists all apps in your Traqt workspace with appId, latest ASO score, slideshows/videos counts, and remaining credits.",
    annotations: {
      title: "List Traqt Workspace Apps",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "save_slideshow_draft",
    title: "Save TikTok Slideshow Draft to Workspace",
    description:
      "Requires TRAQT_API_KEY (traqt_mcp_...). Generates and saves a 6-slide TikTok carousel draft directly into your Traqt Slideshow Studio (0 image credits spent until rendered).",
    annotations: {
      title: "Save TikTok Slideshow Draft to Workspace",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        appId: { type: "number", description: "Target Traqt appId (optional if key is scoped to one app)." },
        title: { type: "string", description: "Optional short title for the slideshow draft." },
        hook: { type: "string", description: "Optional lowercase cover hook." },
        angle: { type: "string", description: "Core pain point or story angle for the 6 slides." },
        format: {
          type: "string",
          enum: ["listicle", "story", "before_after", "myth_buster", "tutorial"],
          description: "Carousel structure (defaults to 'listicle').",
        },
      },
      required: ["angle"],
      additionalProperties: false,
    },
  },
  {
    name: "save_ugc_brief",
    title: "Save UGC Video Brief to Workspace",
    description:
      "Requires TRAQT_API_KEY (traqt_mcp_...). Generates and saves a 10-30s UGC video script and scene brief directly into your Traqt Video Studio (0 video credits spent).",
    annotations: {
      title: "Save UGC Video Brief to Workspace",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        appId: { type: "number", description: "Target Traqt appId (optional if key is scoped to one app)." },
        title: { type: "string", description: "Optional short title for the video brief." },
        hook: { type: "string", description: "Optional opening 3-second hook." },
        angle: { type: "string", description: "Core emotional payoff or pain point angle." },
        platform: {
          type: "string",
          enum: ["tiktok", "meta", "youtube_shorts"],
          description: "Target short-form platform (defaults to 'tiktok').",
        },
        lengthSeconds: {
          type: "number",
          enum: [10, 15, 20, 30],
          description: "Video duration in seconds (defaults to 15).",
        },
      },
      required: ["angle"],
      additionalProperties: false,
    },
  },
  {
    name: "save_screenshot_brief",
    title: "Save 6-Frame Screenshot Set to Workspace",
    description:
      "Requires TRAQT_API_KEY (traqt_mcp_...). Generates and saves a complete 6-frame App Store (6.9\" / 6.5\") or Google Play screenshot set directly inside Screenshot Studio (0 credits).",
    annotations: {
      title: "Save 6-Frame Screenshot Set to Workspace",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        appId: { type: "number", description: "Target Traqt appId (optional if key is scoped to one app)." },
        name: { type: "string", description: "Optional name for the screenshot set." },
        storeTarget: {
          type: "string",
          enum: ["ios_69", "ios_65", "android"],
          description: "Store dimensions (defaults to 'ios_69').",
        },
        theme: {
          type: "string",
          enum: ["dark_charcoal", "clean_light", "brand_gradient", "editorial_split"],
          description: "Visual theme (defaults to 'dark_charcoal').",
        },
        angle: { type: "string", description: "Optional headline focus or conversion angle." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_workspace_results",
    title: "Get Workspace Growth Snapshot",
    description:
      "Requires TRAQT_API_KEY (traqt_mcp_...). Returns your app's latest ASO score, slideshows/videos counts, recent content log views/installs, and saved growth memory.",
    annotations: {
      title: "Get Workspace Growth Snapshot",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        appId: { type: "number", description: "Target Traqt appId (optional if key is scoped to one app)." },
      },
      additionalProperties: false,
    },
  },
] as const;

export const MCP_PROMPTS = [
  {
    name: "market-my-app",
    description:
      "Generate a complete app marketing starter kit (TikTok carousel draft, 15s UGC ad script, and live App Store ASO audit) from an App Store or Google Play link.",
    arguments: [
      {
        name: "storeUrl",
        description: "Apple App Store or Google Play URL of your app",
        required: true,
      },
    ],
  },
  {
    name: "ugc-campaign",
    description:
      "Plan a 1-week TikTok carousel and 15-second UGC video ad testing sprint for a mobile app.",
    arguments: [
      {
        name: "storeUrl",
        description: "Apple App Store or Google Play URL of your app",
        required: true,
      },
    ],
  },
] as const;

export async function executeMcpTool(
  name: string,
  rawArgs: Record<string, unknown> | undefined,
): Promise<{ content: Array<{ type: "text"; text: string }>; isError?: boolean }> {
  const args = rawArgs ?? {};

  try {
    switch (name) {
      case "draft_tiktok_carousel_and_ugc": {
        const storeUrl = typeof args.storeUrl === "string" ? args.storeUrl.trim() : "";
        if (!storeUrl) {
          return {
            isError: true,
            content: [{ type: "text", text: "Missing required argument: storeUrl (Apple App Store or Google Play URL)." }],
          };
        }
        const md = await runDraftCarouselAndUgc(storeUrl, "mcp");
        return { content: [{ type: "text", text: md }] };
      }

      case "get_tiktok_ugc_hooks": {
        const category =
          typeof args.category === "string" &&
          ["all", "consumer", "productivity", "fitness", "ai", "finance"].includes(args.category)
            ? (args.category as HookCategory)
            : "all";
        const format =
          typeof args.format === "string" && ["both", "carousel", "ugc_video"].includes(args.format)
            ? (args.format as HookFormat)
            : "both";
        const md = await runGetTikTokUgcHooks({ category, format });
        return { content: [{ type: "text", text: md }] };
      }

      case "audit_app_store_listing": {
        const storeUrl = typeof args.storeUrl === "string" ? args.storeUrl.trim() : "";
        if (!storeUrl) {
          return {
            isError: true,
            content: [{ type: "text", text: "Missing required argument: storeUrl (Apple App Store or Google Play URL)." }],
          };
        }
        const country = typeof args.country === "string" ? args.country.trim() : undefined;
        const md = await runAuditAppStore(storeUrl, country, "mcp");
        return { content: [{ type: "text", text: md }] };
      }

      case "validate_ios_metadata": {
        const title = typeof args.title === "string" ? args.title : "";
        const subtitle = typeof args.subtitle === "string" ? args.subtitle : "";
        const keywords = typeof args.keywords === "string" ? args.keywords : "";
        const result = validateIosMetadata({ title, subtitle, keywords });
        return { content: [{ type: "text", text: formatValidationMarkdown(result) }] };
      }

      case "validate_android_metadata": {
        const title = typeof args.title === "string" ? args.title : "";
        const shortDescription = typeof args.shortDescription === "string" ? args.shortDescription : "";
        const fullDescription = typeof args.fullDescription === "string" ? args.fullDescription : "";
        const result = validateAndroidMetadata({ title, shortDescription, fullDescription });
        return { content: [{ type: "text", text: formatAndroidValidationMarkdown(result) }] };
      }

      case "check_app_store_readiness": {
        const platform =
          args.platform === "ios" || args.platform === "android" || args.platform === "both"
            ? args.platform
            : "both";
        const report = checkAppStoreReadiness({
          projectPath: typeof args.projectPath === "string" ? args.projectPath.trim() : undefined,
          platform,
          hasSubscriptions: typeof args.hasSubscriptions === "boolean" ? args.hasSubscriptions : undefined,
          hasThirdPartyLogin: typeof args.hasThirdPartyLogin === "boolean" ? args.hasThirdPartyLogin : undefined,
          hasSignInWithApple: typeof args.hasSignInWithApple === "boolean" ? args.hasSignInWithApple : undefined,
          hasAccountCreation: typeof args.hasAccountCreation === "boolean" ? args.hasAccountCreation : undefined,
          hasAccountDeletion: typeof args.hasAccountDeletion === "boolean" ? args.hasAccountDeletion : undefined,
          hasPrivacyPolicyUrl: typeof args.hasPrivacyPolicyUrl === "boolean" ? args.hasPrivacyPolicyUrl : undefined,
          hasPrivacyManifest: typeof args.hasPrivacyManifest === "boolean" ? args.hasPrivacyManifest : undefined,
        });
        return { content: [{ type: "text", text: formatReadinessMarkdown(report) }] };
      }

      case "mine_competitor_reviews": {
        const storeUrl = typeof args.storeUrl === "string" ? args.storeUrl.trim() : "";
        if (!storeUrl) {
          return {
            isError: true,
            content: [{ type: "text", text: "Missing required argument: storeUrl (Apple App Store or Google Play URL)." }],
          };
        }
        const res = await callRemoteMcpTool("mine_competitor_reviews", { storeUrl });
        return {
          ...(res.isError ? { isError: true } : {}),
          content: [{ type: "text", text: res.text }],
        };
      }

      case "list_workspace_apps":
      case "save_slideshow_draft":
      case "save_ugc_brief":
      case "save_screenshot_brief":
      case "get_workspace_results": {
        const res = await callRemoteMcpTool(name, args, { requireAuth: true });
        return {
          ...(res.isError ? { isError: true } : {}),
          content: [{ type: "text", text: res.text }],
        };
      }

      default:
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown tool: ${name}` }],
        };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      isError: true,
      content: [{ type: "text", text: `Traqt tool error: ${message}` }],
    };
  }
}

export function getMcpPromptMessages(
  name: string,
  args: Record<string, unknown> | undefined,
): Array<{ role: "user"; content: { type: "text"; text: string } }> | null {
  const storeUrl = typeof args?.storeUrl === "string" ? args.storeUrl.trim() : "<paste-app-store-url>";

  if (name === "market-my-app") {
    return [
      {
        role: "user",
        content: {
          type: "text",
          text: `Help me market my mobile app (${storeUrl}). First call draft_tiktok_carousel_and_ugc to generate my TikTok carousel and 15-second UGC video script, then call audit_app_store_listing to check my store conversion, and present a clear 4-step action plan.`,
        },
      },
    ];
  }

  if (name === "ugc-campaign") {
    return [
      {
        role: "user",
        content: {
          type: "text",
          text: `Build a 1-week TikTok carousel and UGC video testing plan for ${storeUrl}. Call draft_tiktok_carousel_and_ugc and get_tiktok_ugc_hooks, then give me 3 testable opening hooks and tell me how to render the visuals and AI UGC video in Traqt.`,
        },
      },
    ];
  }

  return null;
}
