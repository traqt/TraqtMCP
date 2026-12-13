import type {
  InstantDropResponse,
  LeaderboardResponse,
  PublicAuditResponse,
} from "./types.js";

export const PACKAGE_VERSION = "1.0.0";
export const DEFAULT_TRAQT_BASE_URL = "https://traqt.net";

export function getTraqtBaseUrl(): string {
  const raw = process.env.TRAQT_API_BASE?.trim();
  if (!raw) return DEFAULT_TRAQT_BASE_URL;
  return raw.replace(/\/+$/, "");
}

export function buildTraqtStudioUrl(storeUrl: string, source: "mcp" | "cli" = "mcp"): string {
  const base = getTraqtBaseUrl();
  const params = new URLSearchParams({
    url: storeUrl,
    utm_source: source,
    utm_medium: "agent",
    utm_campaign: "traqt_mcp",
  });
  return `${base}/app/new?${params.toString()}`;
}

export function buildTraqtAuditUrl(slug: string, source: "mcp" | "cli" = "mcp"): string {
  const base = getTraqtBaseUrl();
  const params = new URLSearchParams({
    utm_source: source,
    utm_medium: "agent",
    utm_campaign: "traqt_mcp",
  });
  return `${base}/audit/${encodeURIComponent(slug)}?${params.toString()}`;
}

export class TraqtApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "TraqtApiError";
    this.status = status;
  }
}

async function requestJson<T>(
  path: string,
  init: RequestInit & { timeoutMs?: number },
): Promise<T> {
  const { timeoutMs = 45_000, ...fetchInit } = init;
  const url = `${getTraqtBaseUrl()}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...fetchInit,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "User-Agent": `traqt-mcp/${PACKAGE_VERSION}`,
        "X-Traqt-Client": "mcp",
        ...(fetchInit.headers ?? {}),
      },
    });

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      const errMsg =
        parsed && typeof parsed === "object" && "error" in parsed && typeof (parsed as { error?: unknown }).error === "string"
          ? (parsed as { error: string }).error
          : `Traqt API returned HTTP ${res.status}`;
      throw new TraqtApiError(errMsg, res.status);
    }

    if (!parsed || typeof parsed !== "object") {
      throw new TraqtApiError("Unexpected empty response from Traqt API.", res.status);
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof TraqtApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new TraqtApiError(
        `Request to ${url} timed out after ${Math.round(timeoutMs / 1000)}s.`,
        504,
      );
    }
    const msg = err instanceof Error ? err.message : String(err);
    throw new TraqtApiError(`Could not reach Traqt API (${msg}).`, 503);
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchInstantDrop(storeUrl: string): Promise<InstantDropResponse> {
  return requestJson<InstantDropResponse>("/api/public/instant-drop", {
    method: "POST",
    body: JSON.stringify({ storeUrl }),
    timeoutMs: 45_000,
  });
}

export async function fetchPublicAudit(
  storeUrl: string,
  country?: string,
): Promise<PublicAuditResponse> {
  const body: Record<string, string> = { storeUrl };
  if (country && /^[a-z]{2}$/i.test(country.trim())) {
    body.country = country.trim().toLowerCase();
  }
  return requestJson<PublicAuditResponse>("/api/public/audit", {
    method: "POST",
    body: JSON.stringify(body),
    timeoutMs: 60_000,
  });
}

export async function fetchPublicLeaderboard(category?: string): Promise<LeaderboardResponse> {
  const params = new URLSearchParams();
  if (category && category !== "all") {
    params.set("category", category);
  }
  const qs = params.toString() ? `?${params.toString()}` : "";
  return requestJson<LeaderboardResponse>(`/api/public/top${qs}`, {
    method: "GET",
    timeoutMs: 8_000,
  });
}
