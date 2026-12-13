export interface InstantDropSlide {
  text: string;
}

export interface InstantDropScene {
  onScreenText: string;
  voiceover: string;
  durationSec: number;
}

export interface InstantDropItem {
  id: number;
  kind: "slideshow" | "video_script" | "text_post";
  platform: "tiktok" | "instagram" | "x";
  title: string;
  hook: string;
  caption: string;
  hashtags: string[];
  rationale: string;
  slides: InstantDropSlide[];
  scenes: InstantDropScene[];
}

export interface InstantDropResponse {
  app: {
    name: string;
    iconUrl: string | null;
    category: string;
    store: "ios" | "android";
    canonicalUrl: string;
  };
  items: InstantDropItem[];
}

export interface AuditCategoryScore {
  id: string;
  label: string;
  score: number;
  grade: string;
  summary: string;
  findings?: string[];
  fixes?: string[];
}

export interface PublicAuditResponse {
  slug: string;
  permalink: string;
  app: {
    name: string;
    sellerName?: string;
    category: string;
    store: "ios" | "android";
    country: string;
    canonicalUrl: string;
    rating?: number | null;
    ratingCount?: number | null;
    screenshotCount?: number;
  };
  overallScore: number;
  overallGrade: string;
  verdict: string;
  categories: AuditCategoryScore[];
  reviewSentiment?: {
    positivePct?: number;
    negativePct?: number;
    totalAnalyzed?: number;
    themes?: Array<{ theme: string; sentiment?: string; count?: number; quote?: string }>;
  };
  topFixes?: string[];
  auditedAt: string;
}

export interface LeaderboardEntry {
  slug?: string;
  appName?: string;
  name?: string;
  category?: string;
  mrrUsd?: number | null;
  growth30dPct?: number | null;
  topHook?: string | null;
  hooks?: string[];
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  categories: string[];
  totalVerifiedApps: number;
  updatedAt: string;
}

export interface IosMetadataValidation {
  valid: boolean;
  title: { value: string; length: number; limit: 30; remaining: number; ok: boolean };
  subtitle: { value: string; length: number; limit: 30; remaining: number; ok: boolean };
  keywords: { value: string; length: number; limit: 100; remaining: number; ok: boolean };
  issues: string[];
  suggestions: string[];
  optimizedKeywords: string;
}

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}
