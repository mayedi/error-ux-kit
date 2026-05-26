import type { ErrorCatalog, ValidationIssue, ValidationOptions } from "../types.js"

const VALID_SEVERITIES = new Set(["info", "warning", "error", "critical"])

const DEFAULT_OPTIONS: Required<ValidationOptions> = {
  requireOwner: true,
  requireCategory: true,
  requireSupportMessageForCritical: true,
  requireActionForRetryable: false,
  allowDeprecated: true,
}

export function validateErrorCatalog(
  catalog: ErrorCatalog,
  options?: ValidationOptions,
): ValidationIssue[] {
  const opts: Required<ValidationOptions> = { ...DEFAULT_OPTIONS, ...options }
  const issues: ValidationIssue[] = []
  const codes = Object.keys(catalog)

  if (codes.length === 0) {
    issues.push({
      code: "__catalog__",
      severity: "warning",
      message: "Catalog is empty.",
      rule: "catalog-not-empty",
    })
    return issues
  }

  for (const code of codes) {
    const entry = catalog[code]
    if (entry === undefined) continue

    const isDeprecated = entry.deprecated === true

    if (isDeprecated && !opts.allowDeprecated) {
      issues.push({
        code,
        severity: "warning",
        message: `${code} is deprecated.`,
        rule: "no-deprecated",
      })
    }

    if (isDeprecated) continue

    if (!entry.userMessage || entry.userMessage.trim().length === 0) {
      issues.push({
        code,
        severity: "error",
        message: `${code}: Missing or empty userMessage.`,
        rule: "require-user-message",
      })
    }

    if (!entry.severity || !VALID_SEVERITIES.has(entry.severity)) {
      issues.push({
        code,
        severity: "error",
        message: `${code}: Missing or invalid severity.`,
        rule: "require-severity",
      })
    }

    if (typeof entry.retryable !== "boolean") {
      issues.push({
        code,
        severity: "error",
        message: `${code}: Missing retryable field (must be boolean).`,
        rule: "require-retryable",
      })
    }

    if (opts.requireOwner && (!entry.owner || entry.owner.trim().length === 0)) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Missing owner.`,
        rule: "require-owner",
      })
    }

    if (opts.requireCategory && !entry.category) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Missing category.`,
        rule: "require-category",
      })
    }

    if (
      opts.requireSupportMessageForCritical &&
      entry.severity === "critical" &&
      (!entry.supportMessage || entry.supportMessage.trim().length === 0)
    ) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Critical errors should include a supportMessage.`,
        rule: "critical-require-support-message",
      })
    }

    if (
      opts.requireActionForRetryable &&
      entry.retryable === true &&
      (!entry.actionLabel || entry.actionLabel.trim().length === 0)
    ) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Retryable errors should include an actionLabel.`,
        rule: "retryable-require-action-label",
      })
    }

    if (
      entry.docsUrl !== undefined &&
      !entry.docsUrl.startsWith("http://") &&
      !entry.docsUrl.startsWith("https://")
    ) {
      issues.push({
        code,
        severity: "warning",
        message: `${code}: Invalid docsUrl — must start with http:// or https://.`,
        rule: "valid-docs-url",
      })
    }
  }

  return issues
}
