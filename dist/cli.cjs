#!/usr/bin/env node
"use strict";

// src/cli.ts
var import_url = require("url");
var import_path = require("path");

// src/validation/validateErrorCatalog.ts
var VALID_SEVERITIES = /* @__PURE__ */ new Set(["info", "warning", "error", "critical"]);
var DEFAULT_OPTIONS = {
  requireOwner: true,
  requireCategory: true,
  requireSupportMessageForCritical: true,
  requireActionForRetryable: false,
  allowDeprecated: true
};
function validateErrorCatalog(catalog, options) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const issues = [];
  const codes = Object.keys(catalog);
  if (codes.length === 0) {
    issues.push({
      code: "__catalog__",
      severity: "warning",
      message: "Catalog is empty.",
      rule: "catalog-not-empty"
    });
    return issues;
  }
  for (const code of codes) {
    const entry = catalog[code];
    if (entry === void 0) continue;
    const isDeprecated = entry.deprecated === true;
    if (isDeprecated && !opts.allowDeprecated) {
      issues.push({
        code,
        severity: "warning",
        message: `${code} is deprecated.`,
        rule: "no-deprecated"
      });
    }
    if (isDeprecated) continue;
    if (!entry.userMessage || entry.userMessage.trim().length === 0) {
      issues.push({
        code,
        severity: "error",
        message: `${code}: Missing or empty userMessage.`,
        rule: "require-user-message"
      });
    }
    if (!entry.severity || !VALID_SEVERITIES.has(entry.severity)) {
      issues.push({
        code,
        severity: "error",
        message: `${code}: Missing or invalid severity.`,
        rule: "require-severity"
      });
    }
    if (typeof entry.retryable !== "boolean") {
      issues.push({
        code,
        severity: "error",
        message: `${code}: Missing retryable field (must be boolean).`,
        rule: "require-retryable"
      });
    }
    if (opts.requireOwner && (!entry.owner || entry.owner.trim().length === 0)) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Missing owner.`,
        rule: "require-owner"
      });
    }
    if (opts.requireCategory && !entry.category) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Missing category.`,
        rule: "require-category"
      });
    }
    if (opts.requireSupportMessageForCritical && entry.severity === "critical" && (!entry.supportMessage || entry.supportMessage.trim().length === 0)) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Critical errors should include a supportMessage.`,
        rule: "critical-require-support-message"
      });
    }
    if (opts.requireActionForRetryable && entry.retryable === true && (!entry.actionLabel || entry.actionLabel.trim().length === 0)) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Retryable errors should include an actionLabel.`,
        rule: "retryable-require-action-label"
      });
    }
    if (entry.docsUrl !== void 0 && !entry.docsUrl.startsWith("http://") && !entry.docsUrl.startsWith("https://")) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Invalid docsUrl \u2014 must start with http:// or https://.`,
        rule: "valid-docs-url"
      });
    }
  }
  return issues;
}

// src/utils/clamp.ts
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// src/report/score.ts
function calculateCoverageScore(input) {
  if (input.isEmpty) return 0;
  let score = 100;
  for (const issue of input.issues) {
    if (issue.severity === "error") {
      score -= 15;
    } else if (issue.severity === "warning") {
      score -= 5;
    }
  }
  score -= input.missingOwners * 2;
  score -= input.missingCategories * 2;
  score -= input.criticalWithoutSupportMessage * 5;
  score -= input.retryableWithoutAction * 3;
  return clamp(score, 0, 100);
}
function getRating(score) {
  if (score >= 95) return "excellent";
  if (score >= 80) return "good";
  if (score >= 60) return "needs-improvement";
  return "poor";
}

// src/report/recommendations.ts
function generateRecommendations(summary, issues, rating) {
  const recommendations = [];
  const hasInvalidDocsUrl = issues.some((i) => i.rule === "valid-docs-url");
  if (summary.missingUserMessages > 0) {
    recommendations.push(
      "Add user-facing messages for every active error to avoid generic fallback UX."
    );
  }
  if (summary.missingOwners > 0) {
    recommendations.push(
      "Add owners to API errors so teams know who is responsible for maintaining the UX copy."
    );
  }
  if (summary.missingCategories > 0) {
    recommendations.push(
      "Add categories to improve reporting and make error handling easier to reason about."
    );
  }
  if (summary.criticalWithoutSupportMessage > 0) {
    recommendations.push(
      "Critical errors should include support guidance so customer-facing teams know what to do."
    );
  }
  if (summary.retryableWithoutAction > 0) {
    recommendations.push(
      "Retryable errors should include action labels such as 'Try again' or 'Retry payment'."
    );
  }
  if (hasInvalidDocsUrl) {
    recommendations.push(
      "Fix invalid docs URLs so engineers can quickly find operational context."
    );
  }
  if (rating === "excellent" && recommendations.length === 0) {
    recommendations.push(
      "Catalog looks healthy. Continue reviewing new API errors during feature development."
    );
  }
  return recommendations;
}

// src/report/generateCoverageReport.ts
var ALL_SEVERITIES = ["info", "warning", "error", "critical"];
var ALL_CATEGORIES = [
  "validation",
  "authentication",
  "authorization",
  "payment",
  "network",
  "service",
  "business-rule",
  "rate-limit",
  "unknown"
];
function generateCoverageReport(catalog, options) {
  const issues = validateErrorCatalog(catalog, options?.validation);
  const codes = Object.keys(catalog);
  const totalErrors = codes.length;
  const deprecatedErrors = codes.filter((c) => catalog[c]?.deprecated === true).length;
  const activeErrors = totalErrors - deprecatedErrors;
  const bySeverity = {
    info: 0,
    warning: 0,
    error: 0,
    critical: 0
  };
  for (const sev of ALL_SEVERITIES) {
    bySeverity[sev] = codes.filter((c) => {
      const e = catalog[c];
      return e !== void 0 && !e.deprecated && e.severity === sev;
    }).length;
  }
  const byCategory = {
    validation: 0,
    authentication: 0,
    authorization: 0,
    payment: 0,
    network: 0,
    service: 0,
    "business-rule": 0,
    "rate-limit": 0,
    unknown: 0
  };
  for (const cat of ALL_CATEGORIES) {
    byCategory[cat] = codes.filter((c) => {
      const e = catalog[c];
      return e !== void 0 && !e.deprecated && e.category === cat;
    }).length;
  }
  const missingUserMessages = codes.filter((c) => {
    const e = catalog[c];
    return e !== void 0 && !e.deprecated && (!e.userMessage || e.userMessage.trim().length === 0);
  }).length;
  const missingOwners = codes.filter((c) => {
    const e = catalog[c];
    return e !== void 0 && !e.deprecated && (!e.owner || e.owner.trim().length === 0);
  }).length;
  const missingCategories = codes.filter((c) => {
    const e = catalog[c];
    return e !== void 0 && !e.deprecated && !e.category;
  }).length;
  const criticalWithoutSupportMessage = codes.filter((c) => {
    const e = catalog[c];
    return e !== void 0 && !e.deprecated && e.severity === "critical" && (!e.supportMessage || e.supportMessage.trim().length === 0);
  }).length;
  const retryableWithoutAction = codes.filter((c) => {
    const e = catalog[c];
    return e !== void 0 && !e.deprecated && e.retryable === true && (!e.actionLabel || e.actionLabel.trim().length === 0);
  }).length;
  const validationErrors = issues.filter((i) => i.severity === "error").length;
  const validationWarnings = issues.filter((i) => i.severity === "warning").length;
  const summary = {
    errors: validationErrors,
    warnings: validationWarnings,
    missingUserMessages,
    missingOwners,
    missingCategories,
    retryableWithoutAction,
    criticalWithoutSupportMessage,
    deprecatedCount: deprecatedErrors
  };
  const coverageScore = calculateCoverageScore({
    issues,
    missingOwners,
    missingCategories,
    criticalWithoutSupportMessage,
    retryableWithoutAction,
    isEmpty: totalErrors === 0
  });
  const rating = getRating(coverageScore);
  const recommendations = generateRecommendations(summary, issues, rating);
  return {
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    totalErrors,
    activeErrors,
    deprecatedErrors,
    coverageScore,
    rating,
    issues,
    summary,
    bySeverity,
    byCategory,
    recommendations
  };
}

// src/checker/createErrorUxChecker.ts
function createErrorUxChecker(options) {
  return {
    check(catalog) {
      const report = generateCoverageReport(catalog);
      let ok = true;
      if (report.summary.errors > 0) {
        ok = false;
      }
      if (options?.failOnWarnings === true && report.summary.warnings > 0) {
        ok = false;
      }
      if (options?.minimumScore !== void 0 && report.coverageScore < options.minimumScore) {
        ok = false;
      }
      return { ok, report };
    }
  };
}

// src/report/formatText.ts
function formatCoverageReportAsText(report) {
  const lines = [];
  lines.push("API Error UX Coverage Report");
  lines.push("=".repeat(40));
  lines.push("");
  lines.push(`Score: ${report.coverageScore}/100 \u2014 ${report.rating}`);
  lines.push("");
  lines.push(`Total errors:      ${report.totalErrors}`);
  lines.push(`Active errors:     ${report.activeErrors}`);
  lines.push(`Deprecated errors: ${report.deprecatedErrors}`);
  lines.push("");
  if (report.issues.length > 0) {
    lines.push("Issues:");
    for (const issue of report.issues) {
      lines.push(`  [${issue.severity}] ${issue.code}: ${issue.message}`);
    }
    lines.push("");
  } else {
    lines.push("No issues found.");
    lines.push("");
  }
  if (report.recommendations.length > 0) {
    lines.push("Recommendations:");
    for (const rec of report.recommendations) {
      lines.push(`  - ${rec}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

// src/report/formatMarkdown.ts
function formatCoverageReportAsMarkdown(report) {
  const lines = [];
  lines.push("# API Error UX Coverage Report");
  lines.push("");
  lines.push(`**Score:** ${report.coverageScore}/100 \u2014 \`${report.rating}\``);
  lines.push("");
  lines.push(`_Generated at: ${report.generatedAt}_`);
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push("| Metric | Value |");
  lines.push("| --- | --- |");
  lines.push(`| Total errors | ${report.totalErrors} |`);
  lines.push(`| Active errors | ${report.activeErrors} |`);
  lines.push(`| Deprecated errors | ${report.deprecatedErrors} |`);
  lines.push(`| Validation errors | ${report.summary.errors} |`);
  lines.push(`| Validation warnings | ${report.summary.warnings} |`);
  lines.push(`| Missing owners | ${report.summary.missingOwners} |`);
  lines.push(`| Missing categories | ${report.summary.missingCategories} |`);
  lines.push("");
  lines.push("## Issues");
  lines.push("");
  if (report.issues.length > 0) {
    lines.push("| Code | Severity | Rule | Message |");
    lines.push("| --- | --- | --- | --- |");
    for (const issue of report.issues) {
      lines.push(
        `| \`${issue.code}\` | ${issue.severity} | \`${issue.rule}\` | ${issue.message} |`
      );
    }
  } else {
    lines.push("No issues found.");
  }
  lines.push("");
  if (report.recommendations.length > 0) {
    lines.push("## Recommendations");
    lines.push("");
    for (const rec of report.recommendations) {
      lines.push(`- ${rec}`);
    }
    lines.push("");
  }
  lines.push("## Breakdown by Severity");
  lines.push("");
  lines.push("| Severity | Count |");
  lines.push("| --- | --- |");
  for (const [severity, count] of Object.entries(report.bySeverity)) {
    lines.push(`| ${severity} | ${count} |`);
  }
  lines.push("");
  lines.push("## Breakdown by Category");
  lines.push("");
  const categoryEntries = Object.entries(report.byCategory).filter(([, count]) => count > 0);
  if (categoryEntries.length > 0) {
    lines.push("| Category | Count |");
    lines.push("| --- | --- |");
    for (const [category, count] of categoryEntries) {
      lines.push(`| ${category} | ${count} |`);
    }
  } else {
    lines.push("_No category data available._");
  }
  lines.push("");
  return lines.join("\n");
}

// src/cli.ts
var USAGE = `
Usage: error-ux-kit check <path-to-catalog> [options]

Options:
  --format text|markdown|json   Output format (default: text)
  --min-score <number>          Fail if coverage score is below this threshold
  --fail-on-warnings            Exit 1 if any warnings exist

Examples:
  error-ux-kit check ./src/errorCatalog.ts
  error-ux-kit check ./src/errorCatalog.js --format markdown
  error-ux-kit check ./src/errorCatalog.js --min-score 80 --fail-on-warnings
`.trim();
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] !== "check") {
    console.error(USAGE);
    process.exit(1);
  }
  const filePath = args[1];
  if (!filePath) {
    console.error("Error: No catalog file path provided.\n");
    console.error(USAGE);
    process.exit(1);
  }
  let format = "text";
  let minScore;
  let failOnWarnings = false;
  for (let i = 2; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--format") {
      const f = args[i + 1];
      if (f === "text" || f === "markdown" || f === "json") {
        format = f;
        i++;
      } else {
        console.error(`Error: --format must be one of: text, markdown, json`);
        process.exit(1);
      }
    } else if (arg === "--min-score") {
      const raw = args[i + 1];
      if (raw === void 0) {
        console.error("Error: --min-score requires a numeric value.");
        process.exit(1);
      }
      const parsed = Number(raw);
      if (Number.isNaN(parsed)) {
        console.error(`Error: --min-score must be a number, got: ${raw}`);
        process.exit(1);
      }
      minScore = parsed;
      i++;
    } else if (arg === "--fail-on-warnings") {
      failOnWarnings = true;
    }
  }
  const absolutePath = (0, import_path.resolve)(process.cwd(), filePath);
  let mod;
  try {
    mod = await import((0, import_url.pathToFileURL)(absolutePath).href);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error: Could not load catalog file: ${filePath}`);
    console.error(message);
    if (filePath.endsWith(".ts")) {
      console.error("\nHint: To load TypeScript files directly, run the CLI via tsx:");
      console.error(`  npx tsx node_modules/.bin/error-ux-kit check ${filePath}`);
    }
    process.exit(1);
  }
  const catalog = extractCatalog(mod);
  if (catalog === void 0) {
    console.error("Error: Could not find an error catalog in the loaded file.");
    console.error(
      "Export a catalog as: default export, `export const errorCatalog`, or `export const catalog`"
    );
    process.exit(1);
  }
  const checker = createErrorUxChecker({ failOnWarnings, minimumScore: minScore });
  const { ok, report } = checker.check(catalog);
  if (format === "json") {
    console.log(JSON.stringify(report, null, 2));
  } else if (format === "markdown") {
    console.log(formatCoverageReportAsMarkdown(report));
  } else {
    console.log(formatCoverageReportAsText(report));
  }
  process.exit(ok ? 0 : 1);
}
function extractCatalog(mod) {
  if (mod === null || typeof mod !== "object") return void 0;
  const m = mod;
  const candidates = [m["default"], m["errorCatalog"], m["catalog"]];
  for (const candidate of candidates) {
    if (candidate !== null && typeof candidate === "object" && !Array.isArray(candidate)) {
      return candidate;
    }
  }
  return void 0;
}
main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error("Unexpected error:", message);
  process.exit(1);
});
