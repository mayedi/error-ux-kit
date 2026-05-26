import type {
  CoverageReport,
  CoverageReportOptions,
  ErrorCatalog,
  ErrorCategory,
  ErrorSeverity,
} from "../types.js"
import { validateErrorCatalog } from "../validation/validateErrorCatalog.js"
import { calculateCoverageScore, getRating } from "./score.js"
import { generateRecommendations } from "./recommendations.js"

const ALL_SEVERITIES: ErrorSeverity[] = ["info", "warning", "error", "critical"]

const ALL_CATEGORIES: ErrorCategory[] = [
  "validation",
  "authentication",
  "authorization",
  "payment",
  "network",
  "service",
  "business-rule",
  "rate-limit",
  "unknown",
]

export function generateCoverageReport(
  catalog: ErrorCatalog,
  options?: CoverageReportOptions,
): CoverageReport {
  const issues = validateErrorCatalog(catalog, options?.validation)

  const codes = Object.keys(catalog)
  const totalErrors = codes.length
  const deprecatedErrors = codes.filter((c) => catalog[c]?.deprecated === true).length
  const activeErrors = totalErrors - deprecatedErrors

  const bySeverity: Record<ErrorSeverity, number> = {
    info: 0,
    warning: 0,
    error: 0,
    critical: 0,
  }
  for (const sev of ALL_SEVERITIES) {
    bySeverity[sev] = codes.filter((c) => {
      const e = catalog[c]
      return e !== undefined && !e.deprecated && e.severity === sev
    }).length
  }

  const byCategory: Record<ErrorCategory, number> = {
    validation: 0,
    authentication: 0,
    authorization: 0,
    payment: 0,
    network: 0,
    service: 0,
    "business-rule": 0,
    "rate-limit": 0,
    unknown: 0,
  }
  for (const cat of ALL_CATEGORIES) {
    byCategory[cat] = codes.filter((c) => {
      const e = catalog[c]
      return e !== undefined && !e.deprecated && e.category === cat
    }).length
  }

  const missingUserMessages = codes.filter((c) => {
    const e = catalog[c]
    return e !== undefined && !e.deprecated && (!e.userMessage || e.userMessage.trim().length === 0)
  }).length

  const missingOwners = codes.filter((c) => {
    const e = catalog[c]
    return e !== undefined && !e.deprecated && (!e.owner || e.owner.trim().length === 0)
  }).length

  const missingCategories = codes.filter((c) => {
    const e = catalog[c]
    return e !== undefined && !e.deprecated && !e.category
  }).length

  const criticalWithoutSupportMessage = codes.filter((c) => {
    const e = catalog[c]
    return (
      e !== undefined &&
      !e.deprecated &&
      e.severity === "critical" &&
      (!e.supportMessage || e.supportMessage.trim().length === 0)
    )
  }).length

  const retryableWithoutAction = codes.filter((c) => {
    const e = catalog[c]
    return (
      e !== undefined &&
      !e.deprecated &&
      e.retryable === true &&
      (!e.actionLabel || e.actionLabel.trim().length === 0)
    )
  }).length

  const validationErrors = issues.filter((i) => i.severity === "error").length
  const validationWarnings = issues.filter((i) => i.severity === "warning").length

  const summary: CoverageReport["summary"] = {
    errors: validationErrors,
    warnings: validationWarnings,
    missingUserMessages,
    missingOwners,
    missingCategories,
    retryableWithoutAction,
    criticalWithoutSupportMessage,
    deprecatedCount: deprecatedErrors,
  }

  const coverageScore = calculateCoverageScore({
    issues,
    missingOwners,
    missingCategories,
    criticalWithoutSupportMessage,
    retryableWithoutAction,
    isEmpty: totalErrors === 0,
  })

  const rating = getRating(coverageScore)
  const recommendations = generateRecommendations(summary, issues, rating)

  return {
    generatedAt: new Date().toISOString(),
    totalErrors,
    activeErrors,
    deprecatedErrors,
    coverageScore,
    rating,
    issues,
    summary,
    bySeverity,
    byCategory,
    recommendations,
  }
}
