import fs from "node:fs";
import path from "node:path";

export interface AppReadinessInput {
  projectPath?: string;
  platform?: "ios" | "android" | "both";
  hasSubscriptions?: boolean;
  hasThirdPartyLogin?: boolean;
  hasSignInWithApple?: boolean;
  hasAccountCreation?: boolean;
  hasAccountDeletion?: boolean;
  hasPrivacyPolicyUrl?: boolean;
  hasPrivacyManifest?: boolean;
}

export interface ReadinessCheckItem {
  id: string;
  severity: "blocker" | "warning" | "pass";
  guideline: string;
  message: string;
}

export interface AppReadinessReport {
  ready: boolean;
  blockers: number;
  warnings: number;
  passed: number;
  inspectedFiles: string[];
  checks: ReadinessCheckItem[];
}

function safeReadText(filePath: string): string | null {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size > 512_000) return null;
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
}

function findShallowFiles(rootDir: string, maxDepth = 3): string[] {
  const results: string[] = [];
  const skipDirs = new Set(["node_modules", ".git", "dist", "build", ".next", "Pods", ".gradle"]);

  function walk(dir: string, depth: number): void {
    if (depth > maxDepth || results.length > 200) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (skipDirs.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (entry.isFile()) {
        results.push(full);
      }
    }
  }

  walk(rootDir, 0);
  return results;
}

export function checkAppStoreReadiness(input: AppReadinessInput): AppReadinessReport {
  const platform = input.platform ?? "both";
  const checkIos = platform === "ios" || platform === "both";
  const checkAndroid = platform === "android" || platform === "both";

  const checks: ReadinessCheckItem[] = [];
  const inspectedFiles: string[] = [];

  // Optional read-only local project scan
  let detectedPrivacyManifest = input.hasPrivacyManifest;
  let detectedThirdPartyAuth = input.hasThirdPartyLogin;
  let detectedAppleAuth = input.hasSignInWithApple;
  let detectedIap = input.hasSubscriptions;

  if (input.projectPath) {
    const resolved = path.resolve(input.projectPath);
    if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      const files = findShallowFiles(resolved, 3);
      const rel = (p: string) => path.relative(resolved, p);

      const pkgPath = path.join(resolved, "package.json");
      const pkgText = safeReadText(pkgPath);
      if (pkgText) {
        inspectedFiles.push("package.json");
        if (/@clerk\/|@react-native-google-signin|expo-auth-session|react-native-fbsdk/i.test(pkgText)) {
          detectedThirdPartyAuth = detectedThirdPartyAuth ?? true;
        }
        if (/expo-apple-authentication|@invertase\/react-native-apple-authentication/i.test(pkgText)) {
          detectedAppleAuth = detectedAppleAuth ?? true;
        }
        if (/react-native-purchases|expo-in-app-purchases|react-native-iap|superwall/i.test(pkgText)) {
          detectedIap = detectedIap ?? true;
        }
      }

      const appJsonPath = path.join(resolved, "app.json");
      const appJsonText = safeReadText(appJsonPath);
      if (appJsonText) {
        inspectedFiles.push("app.json");
        if (/privacyManifests/i.test(appJsonText)) {
          detectedPrivacyManifest = true;
        }
        if (checkIos && /NSCameraUsageDescription/i.test(appJsonText)) {
          checks.push({
            id: "ios-camera-usage",
            severity: "pass",
            guideline: "Apple 5.1.1",
            message: "NSCameraUsageDescription is declared in app.json.",
          });
        }
        if (/\b(TODO|FIXME|example\.com|your-app-name)\b/i.test(appJsonText)) {
          checks.push({
            id: "placeholder-config",
            severity: "blocker",
            guideline: "Apple 2.1 / Play Policy",
            message: "Placeholder string (TODO / example.com / your-app-name) found in app.json.",
          });
        }
      }

      const privacyManifestFile = files.find((f) => path.basename(f) === "PrivacyInfo.xcprivacy");
      if (privacyManifestFile) {
        inspectedFiles.push(rel(privacyManifestFile));
        detectedPrivacyManifest = true;
      }

      const infoPlistFile = files.find((f) => path.basename(f) === "Info.plist");
      if (infoPlistFile) {
        inspectedFiles.push(rel(infoPlistFile));
        const plist = safeReadText(infoPlistFile) ?? "";
        if (/TODO|REPLACE_ME|Your app uses/i.test(plist)) {
          checks.push({
            id: "plist-placeholder",
            severity: "blocker",
            guideline: "Apple 5.1.1",
            message: `Generic or placeholder permission string detected in ${rel(infoPlistFile)}.`,
          });
        } else {
          checks.push({
            id: "plist-present",
            severity: "pass",
            guideline: "Apple 5.1.1",
            message: `Found ${rel(infoPlistFile)} without generic permission placeholders.`,
          });
        }
      }

      const manifestFile = files.find((f) => path.basename(f) === "AndroidManifest.xml");
      if (manifestFile && checkAndroid) {
        inspectedFiles.push(rel(manifestFile));
        const xml = safeReadText(manifestFile) ?? "";
        if (/android:debuggable="true"/i.test(xml)) {
          checks.push({
            id: "android-debuggable",
            severity: "blocker",
            guideline: "Google Play Security",
            message: `android:debuggable="true" found in ${rel(manifestFile)} — Play Console rejects debuggable release builds.`,
          });
        }
      }
    } else {
      checks.push({
        id: "project-path-missing",
        severity: "warning",
        guideline: "Local Scan",
        message: `Project directory not found at "${input.projectPath}" — running checklist-only validation.`,
      });
    }
  }

  // Guideline 4.8 — Sign in with Apple
  if (checkIos && detectedThirdPartyAuth) {
    if (detectedAppleAuth) {
      checks.push({
        id: "sign-in-with-apple",
        severity: "pass",
        guideline: "Apple 4.8",
        message: "Sign in with Apple is enabled alongside third-party login.",
      });
    } else {
      checks.push({
        id: "sign-in-with-apple",
        severity: "blocker",
        guideline: "Apple 4.8",
        message: "Third-party login detected without Sign in with Apple — almost guaranteed iOS App Review rejection.",
      });
    }
  }

  // Guideline 5.1.1(v) — In-App Account Deletion
  if (input.hasAccountCreation) {
    if (input.hasAccountDeletion) {
      checks.push({
        id: "account-deletion",
        severity: "pass",
        guideline: "Apple 5.1.1(v) / Play Data Safety",
        message: "In-app account deletion flow is confirmed.",
      });
    } else {
      checks.push({
        id: "account-deletion",
        severity: "blocker",
        guideline: "Apple 5.1.1(v) / Play Data Safety",
        message: "Apps supporting account creation MUST offer in-app account deletion (not just an email request).",
      });
    }
  }

  // Privacy Manifest (Apple ITMS-91053)
  if (checkIos) {
    if (detectedPrivacyManifest === true) {
      checks.push({
        id: "privacy-manifest",
        severity: "pass",
        guideline: "Apple ITMS-91053",
        message: "PrivacyInfo.xcprivacy / Expo privacyManifests detected.",
      });
    } else if (detectedPrivacyManifest === false || inspectedFiles.length > 0) {
      checks.push({
        id: "privacy-manifest",
        severity: "warning",
        guideline: "Apple ITMS-91053",
        message: "No PrivacyInfo.xcprivacy detected. Declare Required Reason APIs (UserDefaults, file timestamps, etc.) before uploading to App Store Connect.",
      });
    }
  }

  // Guideline 3.1.2 — Auto-Renewable Subscriptions
  if (detectedIap) {
    checks.push({
      id: "subscription-disclosures",
      severity: "warning",
      guideline: "Apple 3.1.2",
      message: "Verify your paywall displays price, billing period, auto-renewal disclosure, Restore Purchases button, and functional Terms of Use (EULA) + Privacy Policy links.",
    });
  }

  // Privacy Policy URL
  if (input.hasPrivacyPolicyUrl === false) {
    checks.push({
      id: "privacy-policy-url",
      severity: "blocker",
      guideline: "Apple 5.1.1 / Play Policy",
      message: "A live, publicly accessible Privacy Policy URL is required both in store metadata and inside the app.",
    });
  } else if (input.hasPrivacyPolicyUrl === true) {
    checks.push({
      id: "privacy-policy-url",
      severity: "pass",
      guideline: "Apple 5.1.1 / Play Policy",
      message: "Live Privacy Policy URL confirmed.",
    });
  }

  if (checks.length === 0) {
    checks.push({
      id: "baseline-reminder",
      severity: "warning",
      guideline: "General Pre-Flight",
      message: "Pass a projectPath (e.g. your Expo/iOS folder) or boolean flags (hasSubscriptions, hasThirdPartyLogin, hasAccountCreation) to run targeted App Review checks.",
    });
  }

  const blockers = checks.filter((c) => c.severity === "blocker").length;
  const warnings = checks.filter((c) => c.severity === "warning").length;
  const passed = checks.filter((c) => c.severity === "pass").length;

  return {
    ready: blockers === 0,
    blockers,
    warnings,
    passed,
    inspectedFiles,
    checks,
  };
}

export function formatReadinessMarkdown(report: AppReadinessReport): string {
  const lines: string[] = [
    `# App Store Submission Pre-Flight: ${report.ready ? "READY (0 Blockers)" : `${report.blockers} BLOCKER(S) FOUND`}`,
    "",
    `- **Blockers**: ${report.blockers} · **Warnings**: ${report.warnings} · **Passed**: ${report.passed}`,
  ];

  if (report.inspectedFiles.length > 0) {
    lines.push(`- **Inspected files**: ${report.inspectedFiles.join(", ")}`);
  }
  lines.push("");

  for (const item of report.checks) {
    const tag = item.severity === "blocker" ? "[BLOCKER]" : item.severity === "warning" ? "[CHECK]" : "[PASS]";
    lines.push(`- ${tag} **${item.guideline}** — ${item.message}`);
  }

  lines.push("");
  lines.push(
    "Ready to audit your live App Store / Google Play conversion page? Call `audit_app_store_listing` or set up Traqt MCP at https://traqt.net/mcp.",
  );

  return lines.join("\n");
}
