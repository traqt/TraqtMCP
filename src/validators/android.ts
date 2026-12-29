export interface AndroidMetadataInput {
  title: string;
  shortDescription?: string;
  fullDescription?: string;
}

export interface AndroidMetadataValidation {
  valid: boolean;
  title: { value: string; length: number; max: 30; ok: boolean };
  shortDescription: { value: string; length: number; max: 80; ok: boolean };
  fullDescription: { value: string; length: number; max: 4000; ok: boolean };
  issues: string[];
  warnings: string[];
  topKeywords: Array<{ word: string; count: number; densityPct: number }>;
}

const PROMO_SPAM_PHRASES = [
  "best app",
  "#1",
  "number one",
  "top app",
  "free download",
  "download now",
  "sale",
  "discount",
  "limited time",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "your", "that", "this", "from", "have", "will",
  "into", "more", "about", "just", "make", "every", "when", "what", "they",
  "them", "their", "there", "been", "being", "than", "then", "also", "only",
  "over", "such", "very", "most", "some", "even", "much", "well", "back",
  "our", "you", "are", "can", "all", "not", "but", "out", "get", "use",
]);

function countChars(str: string): number {
  return [...str].length;
}

export function validateAndroidMetadata(input: AndroidMetadataInput): AndroidMetadataValidation {
  const title = (input.title ?? "").trim();
  const shortDescription = (input.shortDescription ?? "").trim();
  const fullDescription = (input.fullDescription ?? "").trim();

  const titleLen = countChars(title);
  const shortLen = countChars(shortDescription);
  const fullLen = countChars(fullDescription);

  const issues: string[] = [];
  const warnings: string[] = [];

  if (!title) issues.push("App title is required.");
  if (titleLen > 30) {
    issues.push(`Title is ${titleLen}/30 characters (${titleLen - 30} over Google Play's limit).`);
  }
  if (shortLen > 80) {
    issues.push(`Short description is ${shortLen}/80 characters (${shortLen - 80} over Google Play's limit).`);
  }
  if (fullLen > 4000) {
    issues.push(`Full description is ${fullLen}/4000 characters (${fullLen - 4000} over Google Play's limit).`);
  }

  // Policy checks based on public Google Play Metadata Guidelines
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  if (emojiRegex.test(title)) {
    issues.push("Remove emojis or special symbols from the Play Store title (violates Google Play Metadata Policy).");
  }

  if (title.length >= 6 && title === title.toUpperCase() && /[A-Z]/.test(title)) {
    warnings.push("Title is ALL CAPS — Google Play rejects shouting titles unless the brand name is an acronym.");
  }

  const combinedTitleShort = `${title} ${shortDescription}`.toLowerCase();
  const hitPromo = PROMO_SPAM_PHRASES.filter((phrase) => combinedTitleShort.includes(phrase));
  if (hitPromo.length > 0) {
    issues.push(
      `Avoid promotional superlatives in title/short description (${hitPromo.join(", ")}) — flagged by Google Play Metadata Policy.`,
    );
  }

  if (title && titleLen < 16) {
    warnings.push(`Title uses only ${titleLen}/30 characters — room to include 1–2 high-intent keywords.`);
  }
  if (shortDescription && shortLen < 45) {
    warnings.push(`Short description uses only ${shortLen}/80 characters — expand with your core value prop and primary keyword.`);
  }
  if (fullDescription && fullLen < 350) {
    warnings.push(`Full description is short (${fullLen} chars). Aim for 1,200–2,500 chars for stronger Google Play indexing.`);
  }

  // Keyword density check on full description (Google Play indexes full description)
  const words = fullDescription
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const freq = new Map<string, number>();
  for (const w of words) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }

  const totalWords = Math.max(words.length, 1);
  const topKeywords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({
      word,
      count,
      densityPct: Number(((count / totalWords) * 100).toFixed(1)),
    }));

  const stuffed = topKeywords.filter((k) => k.count >= 6 && k.densityPct > 4.5);
  if (stuffed.length > 0) {
    warnings.push(
      `Possible keyword stuffing in full description: ${stuffed.map((k) => `"${k.word}" (${k.densityPct}%)`).join(", ")}. Keep key terms around 1.5–3%.`,
    );
  }

  return {
    valid: issues.length === 0,
    title: { value: title, length: titleLen, max: 30, ok: titleLen > 0 && titleLen <= 30 },
    shortDescription: { value: shortDescription, length: shortLen, max: 80, ok: shortLen <= 80 },
    fullDescription: { value: fullDescription, length: fullLen, max: 4000, ok: fullLen <= 4000 },
    issues,
    warnings,
    topKeywords,
  };
}

export function formatAndroidValidationMarkdown(v: AndroidMetadataValidation): string {
  const lines: string[] = [
    `# Google Play Metadata Check: ${v.valid ? "PASS" : "NEEDS FIXES"}`,
    "",
    `- **Title**: ${v.title.length}/${v.title.max} chars (${v.title.ok ? "ok" : "fix"}) — ${v.title.value || "(empty)"}`,
    `- **Short Description**: ${v.shortDescription.length}/${v.shortDescription.max} chars (${v.shortDescription.ok ? "ok" : "fix"}) — ${v.shortDescription.value || "(empty)"}`,
    `- **Full Description**: ${v.fullDescription.length}/${v.fullDescription.max} chars (${v.fullDescription.ok ? "ok" : "fix"})`,
    "",
  ];

  if (v.issues.length > 0) {
    lines.push("## Issues to Fix (Policy / Limit Blockers)");
    v.issues.forEach((i) => lines.push(`- ${i}`));
    lines.push("");
  }

  if (v.warnings.length > 0) {
    lines.push("## Optimization Suggestions");
    v.warnings.forEach((w) => lines.push(`- ${w}`));
    lines.push("");
  }

  if (v.topKeywords.length > 0) {
    lines.push("## Top Indexed Keywords in Full Description");
    v.topKeywords.forEach((k) => {
      lines.push(`- **${k.word}**: ${k.count}× (${k.densityPct}%)`);
    });
    lines.push("");
  }

  lines.push(
    "Want a live store audit with competitor review mining & TikTok launch assets? Run `audit_app_store_listing` or visit https://traqt.net/mcp.",
  );

  return lines.join("\n");
}
