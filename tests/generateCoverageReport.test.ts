import { describe, it, expect } from "vitest"
import { generateCoverageReport } from "../src/report/generateCoverageReport.js"
import type { ErrorCatalog } from "../src/types.js"

const healthyCatalog: ErrorCatalog = {
  PAYMENT_FAILED: {
    userMessage: "Payment failed.",
    severity: "error",
    retryable: true,
    category: "payment",
    owner: "checkout",
    actionLabel: "Try again",
    supportMessage: "Contact bank.",
  },
  SESSION_EXPIRED: {
    userMessage: "Session expired.",
    severity: "warning",
    retryable: false,
    category: "authentication",
    owner: "auth",
  },
  OLD_CODE: {
    userMessage: "Deprecated.",
    severity: "info",
    retryable: false,
    deprecated: true,
  },
}

describe("generateCoverageReport", () => {
  it("counts totalErrors, activeErrors, deprecatedErrors correctly", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.totalErrors).toBe(3)
    expect(report.activeErrors).toBe(2)
    expect(report.deprecatedErrors).toBe(1)
  })

  it("counts by severity for active errors only", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.bySeverity["error"]).toBe(1)
    expect(report.bySeverity["warning"]).toBe(1)
    expect(report.bySeverity["info"]).toBe(0)
    expect(report.bySeverity["critical"]).toBe(0)
  })

  it("counts by category for active errors only", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.byCategory["payment"]).toBe(1)
    expect(report.byCategory["authentication"]).toBe(1)
    expect(report.byCategory["service"]).toBe(0)
  })

  it("summary.deprecatedCount reflects deprecated entries", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.summary.deprecatedCount).toBe(1)
  })

  it("score is 100 for a perfect catalog", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.coverageScore).toBe(100)
    expect(report.rating).toBe("excellent")
  })

  it("score decreases for validation errors", () => {
    const catalog: ErrorCatalog = {
      BAD: { userMessage: "", severity: "error", retryable: false, category: "service", owner: "t" },
    }
    const report = generateCoverageReport(catalog)
    expect(report.coverageScore).toBeLessThan(100)
    expect(report.summary.errors).toBeGreaterThan(0)
  })

  it("score decreases for missing owners", () => {
    const catalog: ErrorCatalog = {
      X: { userMessage: "msg", severity: "error", retryable: false, category: "service" },
    }
    const report = generateCoverageReport(catalog)
    expect(report.summary.missingOwners).toBe(1)
    expect(report.coverageScore).toBeLessThan(100)
  })

  it("score decreases for missing categories", () => {
    const catalog: ErrorCatalog = {
      X: { userMessage: "msg", severity: "error", retryable: false, owner: "team" },
    }
    const report = generateCoverageReport(catalog)
    expect(report.summary.missingCategories).toBe(1)
    expect(report.coverageScore).toBeLessThan(100)
  })

  it("score is 0 for an empty catalog", () => {
    const report = generateCoverageReport({})
    expect(report.coverageScore).toBe(0)
    expect(report.totalErrors).toBe(0)
  })

  it("score clamps to 0 at minimum", () => {
    const catalog: ErrorCatalog = {}
    const report = generateCoverageReport(catalog)
    expect(report.coverageScore).toBeGreaterThanOrEqual(0)
  })

  it("score clamps to 100 at maximum", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.coverageScore).toBeLessThanOrEqual(100)
  })

  it("rating is poor for very low score", () => {
    const catalog: ErrorCatalog = {
      A: { userMessage: "", severity: "" as never, retryable: undefined as never },
      B: { userMessage: "", severity: "" as never, retryable: undefined as never },
      C: { userMessage: "", severity: "" as never, retryable: undefined as never },
      D: { userMessage: "", severity: "" as never, retryable: undefined as never },
      E: { userMessage: "", severity: "" as never, retryable: undefined as never },
    }
    const report = generateCoverageReport(catalog)
    expect(report.rating).toBe("poor")
  })

  it("rating is excellent for a score >= 95", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.rating).toBe("excellent")
  })

  it("includes generatedAt as an ISO string", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(() => new Date(report.generatedAt)).not.toThrow()
    expect(report.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it("generates recommendations when there are missing owners", () => {
    const catalog: ErrorCatalog = {
      X: { userMessage: "msg", severity: "error", retryable: false, category: "service" },
    }
    const report = generateCoverageReport(catalog)
    expect(report.recommendations.some((r) => r.toLowerCase().includes("owner"))).toBe(true)
  })

  it("generates recommendation for missing categories", () => {
    const catalog: ErrorCatalog = {
      X: { userMessage: "msg", severity: "error", retryable: false, owner: "team" },
    }
    const report = generateCoverageReport(catalog)
    expect(report.recommendations.some((r) => r.toLowerCase().includes("categor"))).toBe(true)
  })

  it("generates healthy recommendation when catalog is excellent", () => {
    const report = generateCoverageReport(healthyCatalog)
    expect(report.recommendations.some((r) => r.toLowerCase().includes("healthy"))).toBe(true)
  })

  it("counts critical without support message in summary", () => {
    const catalog: ErrorCatalog = {
      OUTAGE: {
        userMessage: "Outage.",
        severity: "critical",
        retryable: true,
        category: "service",
        owner: "platform",
      },
    }
    const report = generateCoverageReport(catalog)
    expect(report.summary.criticalWithoutSupportMessage).toBe(1)
  })

  it("passes validation options through", () => {
    const catalog: ErrorCatalog = {
      X: { userMessage: "msg", severity: "error", retryable: false },
    }
    const withOwner = generateCoverageReport(catalog, {
      validation: { requireOwner: true, requireCategory: true },
    })
    const withoutOwner = generateCoverageReport(catalog, {
      validation: { requireOwner: false, requireCategory: false },
    })
    expect(withOwner.issues.length).toBeGreaterThan(withoutOwner.issues.length)
  })
})
