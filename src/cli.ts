#!/usr/bin/env node
import { callRemoteMcpTool, PACKAGE_VERSION } from "./api.js";
import { startStdioMcpServer } from "./mcp-server.js";
import {
  formatValidationMarkdown,
  runAuditAppStore,
  runDraftCarouselAndUgc,
  runGetTikTokUgcHooks,
  validateIosMetadata,
  type HookCategory,
  type HookFormat,
} from "./tools.js";
import {
  formatAndroidValidationMarkdown,
  validateAndroidMetadata,
} from "./validators/android.js";
import {
  checkAppStoreReadiness,
  formatReadinessMarkdown,
} from "./validators/readiness.js";

const HELP_TEXT = `traqt-mcp v${PACKAGE_VERSION} — Mobile app marketing MCP server & CLI by Traqt (https://traqt.net)

USAGE
  traqt-mcp                                   Start stdio MCP server (for Claude Code, Codex, Cursor)
  traqt-mcp audit <app-store-or-play-url>     Run a free 10-second A–F App Store / Google Play audit
  traqt-mcp mine <app-store-or-play-url>      Mine competitor friction themes & 5 cold-stranger TikTok hooks
  traqt-mcp draft <app-store-or-play-url>     Generate TikTok carousel copy + 15s UGC video ad script
  traqt-mcp hooks [--category <cat>]          Show proven 2026 TikTok carousel & UGC video hooks
  traqt-mcp apps                              List apps in your Traqt workspace (requires TRAQT_API_KEY)
  traqt-mcp validate --title "..." [--subtitle "..."] [--keywords "..."]
                                              Validate iOS App Store 30/30/100 limits offline
  traqt-mcp validate-android --title "..." [--short "..."] [--full "..."]
                                              Validate Google Play 30/80/4000 limits & policies offline
  traqt-mcp preflight [project-dir] [--platform ios|android|both]
                                              Run offline App Review & Play Store pre-flight checks

OPTIONS
  --country <code>       2-letter App Store country code for audit (e.g. us, gb, ca)
  --category <cat>       all | consumer | productivity | fitness | ai | finance
  --format <fmt>         both | carousel | ugc_video
  -h, --help             Show this help
  -v, --version          Print version

ENVIRONMENT
  TRAQT_API_KEY          Optional scoped key (traqt_mcp_...) from https://traqt.net/mcp to unlock workspace tools

EXAMPLES
  npx -y @traqt/mcp audit "https://apps.apple.com/us/app/strava-run-bike-hike/id426826309"
  npx -y @traqt/mcp mine "https://apps.apple.com/us/app/duolingo-language-lessons/id570060128"
  npx -y @traqt/mcp validate --title "Kozy: Breathing Timer" --subtitle "Quiet anxiety in 90s" --keywords "calm,sleep,stress"
  npx -y @traqt/mcp validate-android --title "Kozy: Breathing Timer" --short "Quiet anxiety in 90 seconds with guided breathing."
  npx -y @traqt/mcp preflight ./my-expo-app --platform ios
`;

function getFlag(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  // No arguments -> run stdio MCP server for Claude Code / Codex / Cursor / Claude Desktop
  if (args.length === 0 || args[0] === "serve" || args[0] === "mcp") {
    startStdioMcpServer();
    return;
  }

  const cmd = args[0];

  if (cmd === "-h" || cmd === "--help" || cmd === "help") {
    process.stdout.write(HELP_TEXT);
    return;
  }

  if (cmd === "-v" || cmd === "--version" || cmd === "version") {
    process.stdout.write(`${PACKAGE_VERSION}\n`);
    return;
  }

  try {
    if (cmd === "draft" || cmd === "ugc" || cmd === "carousel") {
      const storeUrl = args[1]?.trim();
      if (!storeUrl || storeUrl.startsWith("-")) {
        process.stderr.write("Error: Provide an Apple App Store or Google Play URL.\n");
        process.stderr.write('Example: traqt-mcp draft "https://apps.apple.com/us/app/..."\n');
        process.exit(1);
      }
      const out = await runDraftCarouselAndUgc(storeUrl, "cli");
      process.stdout.write(`${out}\n`);
      return;
    }

    if (cmd === "audit" || cmd === "aso") {
      const storeUrl = args[1]?.trim();
      if (!storeUrl || storeUrl.startsWith("-")) {
        process.stderr.write("Error: Provide an Apple App Store or Google Play URL.\n");
        process.stderr.write('Example: traqt-mcp audit "https://apps.apple.com/us/app/..."\n');
        process.exit(1);
      }
      const country = getFlag(args, "--country");
      const out = await runAuditAppStore(storeUrl, country, "cli");
      process.stdout.write(`${out}\n`);
      return;
    }

    if (cmd === "hooks") {
      const rawCat = getFlag(args, "--category") ?? "all";
      const rawFmt = getFlag(args, "--format") ?? "both";
      const category: HookCategory = ["all", "consumer", "productivity", "fitness", "ai", "finance"].includes(rawCat)
        ? (rawCat as HookCategory)
        : "all";
      const format: HookFormat = ["both", "carousel", "ugc_video"].includes(rawFmt)
        ? (rawFmt as HookFormat)
        : "both";
      const out = await runGetTikTokUgcHooks({ category, format });
      process.stdout.write(`${out}\n`);
      return;
    }

    if (cmd === "mine" || cmd === "competitor") {
      const storeUrl = args[1]?.trim();
      if (!storeUrl || storeUrl.startsWith("-")) {
        process.stderr.write("Error: Provide a competitor Apple App Store or Google Play URL.\n");
        process.stderr.write('Example: traqt-mcp mine "https://apps.apple.com/us/app/..."\n');
        process.exit(1);
      }
      const res = await callRemoteMcpTool("mine_competitor_reviews", { storeUrl });
      if (res.isError) {
        process.stderr.write(`${res.text}\n`);
        process.exit(1);
      }
      process.stdout.write(`${res.text}\n`);
      return;
    }

    if (cmd === "apps") {
      const res = await callRemoteMcpTool("list_workspace_apps", {}, { requireAuth: true });
      if (res.isError) {
        process.stderr.write(`${res.text}\n`);
        process.exit(1);
      }
      process.stdout.write(`${res.text}\n`);
      return;
    }

    if (cmd === "validate") {
      const title = getFlag(args, "--title") ?? "";
      const subtitle = getFlag(args, "--subtitle") ?? "";
      const keywords = getFlag(args, "--keywords") ?? "";
      if (!title) {
        process.stderr.write('Error: Missing --title. Example: traqt-mcp validate --title "My App"\n');
        process.exit(1);
      }
      const res = validateIosMetadata({ title, subtitle, keywords });
      process.stdout.write(`${formatValidationMarkdown(res)}\n`);
      if (!res.valid) process.exit(1);
      return;
    }

    if (cmd === "validate-android" || cmd === "android") {
      const title = getFlag(args, "--title") ?? "";
      const shortDescription = getFlag(args, "--short") ?? "";
      const fullDescription = getFlag(args, "--full") ?? "";
      if (!title) {
        process.stderr.write('Error: Missing --title. Example: traqt-mcp validate-android --title "My App"\n');
        process.exit(1);
      }
      const res = validateAndroidMetadata({ title, shortDescription, fullDescription });
      process.stdout.write(`${formatAndroidValidationMarkdown(res)}\n`);
      if (!res.valid) process.exit(1);
      return;
    }

    if (cmd === "preflight" || cmd === "readiness") {
      const maybePath = args[1] && !args[1].startsWith("-") ? args[1].trim() : undefined;
      const rawPlat = getFlag(args, "--platform") ?? "both";
      const platform =
        rawPlat === "ios" || rawPlat === "android" || rawPlat === "both" ? rawPlat : "both";
      const report = checkAppStoreReadiness({
        projectPath: maybePath,
        platform,
        hasSubscriptions: args.includes("--subscriptions") ? true : undefined,
        hasThirdPartyLogin: args.includes("--third-party-login") ? true : undefined,
        hasSignInWithApple: args.includes("--apple-signin") ? true : undefined,
        hasAccountCreation: args.includes("--accounts") ? true : undefined,
        hasAccountDeletion: args.includes("--account-deletion") ? true : undefined,
        hasPrivacyPolicyUrl: args.includes("--privacy-policy") ? true : undefined,
      });
      process.stdout.write(`${formatReadinessMarkdown(report)}\n`);
      if (!report.ready) process.exit(1);
      return;
    }

    // Convenience: if user runs `traqt-audit https://apps.apple.com/...` directly without a subcommand
    if (cmd && /^https?:\/\//i.test(cmd)) {
      const out = await runAuditAppStore(cmd, getFlag(args, "--country"), "cli");
      process.stdout.write(`${out}\n`);
      return;
    }

    process.stderr.write(`Unknown command: ${cmd}\nRun "traqt-mcp --help" for usage.\n`);
    process.exit(1);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${msg}\n`);
    process.exit(1);
  }
}

void main();
