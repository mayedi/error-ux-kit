"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var src_exports = {};
__export(src_exports, {
  createErrorUxChecker: () => createErrorUxChecker,
  createFallbackUxError: () => createFallbackUxError,
  defineErrorCatalog: () => defineErrorCatalog,
  formatCoverageReportAsMarkdown: () => formatCoverageReportAsMarkdown,
  formatCoverageReportAsText: () => formatCoverageReportAsText,
  generateCoverageReport: () => generateCoverageReport,
  mapApiError: () => mapApiError,
  normalizeApiError: () => normalizeApiError,
  validateErrorCatalog: () => validateErrorCatalog
});
module.exports = __toCommonJS(src_exports);

// src/catalog/defineErrorCatalog.ts
function defineErrorCatalog(catalog) {
  return catalog;
}

// src/utils/isPlainObject.ts
function isPlainObject(value) {
  if (typeof value !== "object" || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

// src/mapping/normalizeApiError.ts
function normalizeApiError(input) {
  if (input === null || input === void 0) {
    return { code: "UNKNOWN_ERROR", raw: input };
  }
  if (typeof input === "string") {
    return { code: "UNKNOWN_ERROR", message: input || void 0, raw: input };
  }
  if (input instanceof Error) {
    const err = input;
    const code = (typeof err.code === "string" && err.code.length > 0 ? err.code : null) ?? (typeof err.errorCode === "string" && err.errorCode.length > 0 ? err.errorCode : null) ?? "UNKNOWN_ERROR";
    return { code, message: err.message || void 0, raw: input };
  }
  if (isPlainObject(input)) {
    const response = isPlainObject(input["response"]) ? input["response"] : void 0;
    const data = response !== void 0 && isPlainObject(response["data"]) ? response["data"] : void 0;
    let code = "UNKNOWN_ERROR";
    if (typeof input["code"] === "string" && input["code"].length > 0) {
      code = input["code"];
    } else if (typeof input["errorCode"] === "string" && input["errorCode"].length > 0) {
      code = input["errorCode"];
    } else if (typeof input["type"] === "string" && input["type"].length > 0) {
      code = input["type"];
    } else if (data !== void 0 && typeof data["code"] === "string" && data["code"].length > 0) {
      code = data["code"];
    } else if (data !== void 0 && typeof data["errorCode"] === "string" && data["errorCode"].length > 0) {
      code = data["errorCode"];
    }
    let message;
    if (typeof input["message"] === "string" && input["message"].length > 0) {
      message = input["message"];
    } else if (data !== void 0 && typeof data["message"] === "string" && data["message"].length > 0) {
      message = data["message"];
    }
    let status;
    if (typeof input["status"] === "number") {
      status = input["status"];
    } else if (typeof input["statusCode"] === "number") {
      status = input["statusCode"];
    } else if (response !== void 0 && typeof response["status"] === "number") {
      status = response["status"];
    }
    return { code, message, status, raw: input };
  }
  return { code: "UNKNOWN_ERROR", raw: input };
}

// src/mapping/createFallbackUxError.ts
function createFallbackUxError(normalizedError, options) {
  const result = {
    code: normalizedError.code,
    known: false,
    userMessage: options?.userMessage ?? "Something went wrong. Please try again.",
    severity: options?.severity ?? "error",
    retryable: options?.retryable ?? true,
    category: options?.category ?? "unknown",
    raw: normalizedError.raw
  };
  if (normalizedError.status !== void 0) {
    result.status = normalizedError.status;
  }
  if (normalizedError.message !== void 0) {
    result.originalMessage = normalizedError.message;
  }
  return result;
}

// src/mapping/mapApiError.ts
function mapApiError(input, catalog, options) {
  const normalized = normalizeApiError(input);
  const entry = catalog[normalized.code];
  if (entry !== void 0) {
    const result = {
      code: normalized.code,
      known: true,
      userMessage: entry.userMessage,
      severity: entry.severity,
      retryable: entry.retryable,
      raw: normalized.raw
    };
    if (entry.category !== void 0) result.category = entry.category;
    if (entry.owner !== void 0) result.owner = entry.owner;
    if (entry.supportMessage !== void 0) result.supportMessage = entry.supportMessage;
    if (entry.developerMessage !== void 0) result.developerMessage = entry.developerMessage;
    if (entry.docsUrl !== void 0) result.docsUrl = entry.docsUrl;
    if (entry.actionLabel !== void 0) result.actionLabel = entry.actionLabel;
    if (normalized.status !== void 0) result.status = normalized.status;
    if (normalized.message !== void 0) result.originalMessage = normalized.message;
    return result;
  }
  return createFallbackUxError(normalized, options?.fallback);
}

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createErrorUxChecker,
  createFallbackUxError,
  defineErrorCatalog,
  formatCoverageReportAsMarkdown,
  formatCoverageReportAsText,
  generateCoverageReport,
  mapApiError,
  normalizeApiError,
  validateErrorCatalog
});
//# sourceMappingURL=index.cjs.map