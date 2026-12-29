import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, "../dist/cli.js");

let server;
let baseUrl;
let lastHeaders = {};
let lastBody = null;

before(async () => {
  server = http.createServer((req, res) => {
    lastHeaders = req.headers;
    let body = "";
    req.on("data", (c) => {
      body += c;
    });
    req.on("end", () => {
      try {
        lastBody = body ? JSON.parse(body) : null;
      } catch {
        lastBody = null;
      }

      if (req.method === "POST" && req.url === "/api/public/instant-drop") {
        if (lastBody?.storeUrl === "https://rate-limited.example") {
          res.writeHead(429, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Rate limit hit. Sign up free at traqt.net." }));
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            app: {
              name: "Kozy Calm",
              iconUrl: null,
              category: "Health & Fitness",
              store: "ios",
              canonicalUrl: "https://apps.apple.com/us/app/kozy-calm/id123456789",
            },
            items: [
              {
                id: 1,
                kind: "slideshow",
                platform: "tiktok",
                title: "3 breathing habits",
                hook: "3 habits that quiet anxiety in 90 seconds",
                caption: "Save this for tonight.",
                hashtags: ["anxiety", "calmapp"],
                rationale: "Short numbered tips earn high saves.",
                slides: [
                  { text: "3 habits that quiet anxiety in 90 seconds" },
                  { text: "1. Exhale longer than you inhale" },
                  { text: "2. Drop your shoulders before bed" },
                  { text: "3. Open Kozy Calm for a 90s guided pacer" },
                  { text: "Search Kozy Calm on the App Store" },
                ],
                scenes: [],
              },
              {
                id: 2,
                kind: "video_script",
                platform: "instagram",
                title: "Late-night panic fix",
                hook: "If your brain races at 2am, try this 90-second reset",
                caption: "Works every single night.",
                hashtags: ["sleep"],
                rationale: "Shows the aha-moment inside 3 seconds.",
                slides: [],
                scenes: [
                  {
                    onScreenText: "Brain racing at 2am?",
                    voiceover: "If your mind will not shut off at 2am, try this.",
                    durationSec: 3,
                  },
                  {
                    onScreenText: "One tap in Kozy Calm",
                    voiceover: "I open Kozy Calm and follow the 90-second breathing circle.",
                    durationSec: 7,
                  },
                  {
                    onScreenText: "Search Kozy Calm",
                    voiceover: "Heart rate drops in under two minutes. Search Kozy Calm.",
                    durationSec: 5,
                  },
                ],
              },
            ],
          }),
        );
        return;
      }

      if (req.method === "POST" && req.url === "/api/public/audit") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            slug: "kozy-calm-us",
            permalink: "/audit/kozy-calm-us",
            app: {
              name: "Kozy Calm",
              category: "Health & Fitness",
              store: "ios",
              country: lastBody?.country ?? "us",
              canonicalUrl: "https://apps.apple.com/us/app/kozy-calm/id123456789",
              rating: 4.8,
              ratingCount: 412,
              screenshotCount: 5,
            },
            overallScore: 84,
            overallGrade: "B+",
            verdict: "Strong ratings, but your title leaves 18 keyword characters unused.",
            categories: [
              {
                id: "metadata",
                label: "Title & Keywords",
                score: 72,
                grade: "C+",
                summary: "Add high-intent breathing terms to your 30-char title.",
              },
            ],
            reviewSentiment: {
              themes: [{ theme: "Fast panic relief", sentiment: "positive", quote: "Calmed me down in 2 minutes." }],
            },
            topFixes: ["Expand App Store title from 9 to 28 characters."],
            auditedAt: "2026-12-13T00:00:00.000Z",
          }),
        );
        return;
      }

      if (req.method === "GET" && req.url?.startsWith("/api/public/top")) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            entries: [
              {
                slug: "kozy-calm",
                appName: "Kozy Calm",
                category: "Health & Fitness",
                mrrUsd: 18500,
                topHook: "POV: you finally stopped doomscrolling at 1am",
              },
            ],
            categories: ["Health & Fitness"],
            totalVerifiedApps: 1,
            updatedAt: "2026-12-13T00:00:00.000Z",
          }),
        );
        return;
      }

      if (req.method === "POST" && req.url === "/api/mcp") {
        const toolName = lastBody?.params?.name;
        if (toolName === "mine_competitor_reviews") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              jsonrpc: "2.0",
              id: lastBody.id,
              result: {
                content: [
                  {
                    type: "text",
                    text: "# Competitor Review & Gap Mining — Calm\n\n## Top User Friction & Complaint Themes\n1. **Paywall friction** (high)",
                  },
                ],
              },
            }),
          );
          return;
        }
        if (toolName === "list_workspace_apps") {
          const authHeader = req.headers.authorization || "";
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              jsonrpc: "2.0",
              id: lastBody.id,
              result: {
                content: [
                  {
                    type: "text",
                    text: `# Traqt Workspace Apps (1)\n\nAuth: ${authHeader}`,
                  },
                ],
              },
            }),
          );
          return;
        }
      }

      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

function runCli(args, extraEnv = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [CLI_PATH, ...args], {
      env: { ...process.env, TRAQT_API_BASE: baseUrl, ...extraEnv },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

async function runMcpSession(requests, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_PATH], {
      env: { ...process.env, TRAQT_API_BASE: baseUrl, ...extraEnv },
      stdio: ["pipe", "pipe", "pipe"],
    });
    const responses = [];
    let buf = "";
    let stderr = "";

    const expectedCount = requests.filter((r) => r.id !== undefined).length;
    const timeout = setTimeout(() => {
      child.kill();
      reject(new Error(`MCP session timed out. Got ${responses.length}/${expectedCount}. stderr=${stderr}`));
    }, 10_000);

    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.stdout.on("data", (chunk) => {
      buf += chunk.toString();
      let idx = buf.indexOf("\n");
      while (idx !== -1) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (line) responses.push(JSON.parse(line));
        idx = buf.indexOf("\n");
      }
      if (responses.length >= expectedCount) {
        clearTimeout(timeout);
        child.stdin.end();
        child.kill();
        resolve({ responses, stderr });
      }
    });

    for (const req of requests) {
      child.stdin.write(`${JSON.stringify(req)}\n`);
    }
  });
}

describe("MCP stdio server", () => {
  test("initializes v2.1.0, lists all 12 tools & prompts, and executes offline + public + workspace tools cleanly", async () => {
    const { responses, stderr } = await runMcpSession(
      [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
        { jsonrpc: "2.0", method: "notifications/initialized" },
        { jsonrpc: "2.0", id: 2, method: "ping" },
        { jsonrpc: "2.0", id: 3, method: "tools/list" },
        { jsonrpc: "2.0", id: 4, method: "prompts/list" },
        {
          jsonrpc: "2.0",
          id: 5,
          method: "tools/call",
          params: {
            name: "draft_tiktok_carousel_and_ugc",
            arguments: { storeUrl: "https://apps.apple.com/us/app/kozy-calm/id123456789" },
          },
        },
        {
          jsonrpc: "2.0",
          id: 6,
          method: "tools/call",
          params: {
            name: "audit_app_store_listing",
            arguments: { storeUrl: "https://apps.apple.com/us/app/kozy-calm/id123456789", country: "ca" },
          },
        },
        {
          jsonrpc: "2.0",
          id: 7,
          method: "tools/call",
          params: { name: "get_tiktok_ugc_hooks", arguments: { category: "consumer" } },
        },
        {
          jsonrpc: "2.0",
          id: 8,
          method: "tools/call",
          params: {
            name: "validate_ios_metadata",
            arguments: {
              title: "Kozy: Breathing Timer",
              subtitle: "Quiet anxiety in 90s",
              keywords: "calm, sleep, free, timer, stress",
            },
          },
        },
        {
          jsonrpc: "2.0",
          id: 9,
          method: "tools/call",
          params: {
            name: "mine_competitor_reviews",
            arguments: { storeUrl: "https://apps.apple.com/us/app/calm/id571800810" },
          },
        },
        {
          jsonrpc: "2.0",
          id: 12,
          method: "tools/call",
          params: {
            name: "list_workspace_apps",
            arguments: {},
          },
        },
        {
          jsonrpc: "2.0",
          id: 14,
          method: "tools/call",
          params: {
            name: "validate_android_metadata",
            arguments: {
              title: "Kozy #1 Best App",
              shortDescription: "Quiet anxiety in 90 seconds with guided breathing.",
              fullDescription: "Kozy helps you quiet anxiety in 90 seconds with a simple breathing pacer.",
            },
          },
        },
        {
          jsonrpc: "2.0",
          id: 15,
          method: "tools/call",
          params: {
            name: "check_app_store_readiness",
            arguments: {
              platform: "ios",
              hasThirdPartyLogin: true,
              hasSignInWithApple: false,
              hasAccountCreation: true,
              hasAccountDeletion: false,
            },
          },
        },
      ],
      { TRAQT_API_KEY: "traqt_mcp_test_secret_key_1234567890" },
    );

    assert.equal(stderr, "");
    const byId = new Map(responses.map((r) => [r.id, r]));

    assert.equal(byId.get(1).result.protocolVersion, "2025-06-18");
    assert.equal(byId.get(1).result.serverInfo.name, "@traqt/mcp");
    assert.equal(byId.get(1).result.serverInfo.version, "2.1.0");
    assert.deepEqual(byId.get(2).result, {});
    assert.equal(byId.get(3).result.tools.length, 12);
    assert.equal(byId.get(4).result.prompts.length, 2);

    const draftText = byId.get(5).result.content[0].text;
    assert.match(draftText, /TikTok Photo Carousel/);
    assert.match(draftText, /15-Second UGC Video Ad Script/);
    assert.match(draftText, /utm_source=mcp/);
    assert.equal(lastHeaders["x-traqt-client"], "mcp");

    const auditText = byId.get(6).result.content[0].text;
    assert.match(auditText, /Grade B\+ \(84\/100\)/);
    assert.match(auditText, /\(CA\)/);
    assert.match(auditText, /\/audit\/kozy-calm-us\?utm_source=mcp/);

    const hooksText = byId.get(7).result.content[0].text;
    assert.match(hooksText, /Live Verified Leaderboard Hooks/);
    assert.match(hooksText, /Honest Daily Confession/);

    const valText = byId.get(8).result.content[0].text;
    assert.match(valText, /NEEDS FIXES/);
    assert.match(valText, /Spaces detected after commas/);
    assert.match(valText, /Wasted stop words/);
    assert.match(valText, /calm,sleep,stress/);

    const mineText = byId.get(9).result.content[0].text;
    assert.match(mineText, /Competitor Review & Gap Mining/);

    const appsText = byId.get(12).result.content[0].text;
    assert.match(appsText, /Traqt Workspace Apps/);
    assert.match(appsText, /Bearer traqt_mcp_test_secret_key_1234567890/);

    const androidText = byId.get(14).result.content[0].text;
    assert.match(androidText, /NEEDS FIXES/);
    assert.match(androidText, /promotional superlatives/);

    const readinessText = byId.get(15).result.content[0].text;
    assert.match(readinessText, /2 BLOCKER\(S\) FOUND/);
    assert.match(readinessText, /Apple 4\.8/);
    assert.match(readinessText, /Apple 5\.1\.1\(v\)/);
  });

  test("handles missing TRAQT_API_KEY, rate limit, and unknown method cleanly", async () => {
    const { responses } = await runMcpSession(
      [
        {
          jsonrpc: "2.0",
          id: 10,
          method: "tools/call",
          params: {
            name: "draft_tiktok_carousel_and_ugc",
            arguments: { storeUrl: "https://rate-limited.example" },
          },
        },
        { jsonrpc: "2.0", id: 11, method: "nonexistent/method" },
        {
          jsonrpc: "2.0",
          id: 13,
          method: "tools/call",
          params: { name: "list_workspace_apps", arguments: {} },
        },
      ],
      { TRAQT_API_KEY: "" },
    );

    const byId = new Map(responses.map((r) => [r.id, r]));
    assert.equal(byId.get(10).result.isError, true);
    assert.match(byId.get(10).result.content[0].text, /Rate limit hit/);
    assert.equal(byId.get(11).error.code, -32601);
    assert.equal(byId.get(13).result.isError, true);
    assert.match(byId.get(13).result.content[0].text, /TRAQT_API_KEY/);
  });
});

describe("Terminal CLI", () => {
  test("runs draft, audit, mine, apps, hooks, validate, validate-android, preflight, and version subcommands", async () => {
    const ver = await runCli(["--version"]);
    assert.equal(ver.code, 0);
    assert.equal(ver.stdout.trim(), "2.1.0");

    const draft = await runCli(["draft", "https://apps.apple.com/us/app/kozy-calm/id123456789"]);
    assert.equal(draft.code, 0);
    assert.match(draft.stdout, /utm_source=cli/);

    const audit = await runCli(["audit", "https://apps.apple.com/us/app/kozy-calm/id123456789"]);
    assert.equal(audit.code, 0);
    assert.match(audit.stdout, /Grade B\+/);

    const mine = await runCli(["mine", "https://apps.apple.com/us/app/calm/id571800810"]);
    assert.equal(mine.code, 0);
    assert.match(mine.stdout, /Paywall friction/);

    const apps = await runCli(["apps"], { TRAQT_API_KEY: "traqt_mcp_cli_key_1234567890" });
    assert.equal(apps.code, 0);
    assert.match(apps.stdout, /Traqt Workspace Apps/);

    const valid = await runCli([
      "validate",
      "--title",
      "Kozy: Breathing Timer",
      "--subtitle",
      "Quiet anxiety in 90s",
      "--keywords",
      "calm,sleep,stress,panic,relief",
    ]);
    assert.equal(valid.code, 0);
    assert.match(valid.stdout, /PASS/);

    const androidPass = await runCli([
      "validate-android",
      "--title",
      "Kozy: Breathing Timer",
      "--short",
      "Quiet anxiety in 90 seconds with a simple guided breathing ring.",
    ]);
    assert.equal(androidPass.code, 0);
    assert.match(androidPass.stdout, /PASS/);

    const tmpProj = fs.mkdtempSync(path.join(os.tmpdir(), "traqt-preflight-"));
    try {
      fs.writeFileSync(
        path.join(tmpProj, "package.json"),
        JSON.stringify({ dependencies: { "@clerk/clerk-expo": "^2.0.0", "expo-apple-authentication": "^7.0.0" } }),
      );
      fs.writeFileSync(
        path.join(tmpProj, "app.json"),
        JSON.stringify({ expo: { ios: { privacyManifests: { NSPrivacyAccessedAPITypes: [] } } } }),
      );
      const preflight = await runCli(["preflight", tmpProj, "--platform", "ios"]);
      assert.equal(preflight.code, 0);
      assert.match(preflight.stdout, /READY \(0 Blockers\)/);
    } finally {
      fs.rmSync(tmpProj, { recursive: true, force: true });
    }
  });
});
