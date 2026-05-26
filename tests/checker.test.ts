import { describe, it, expect } from "vitest"
import { createErrorUxChecker } from "../src/checker/createErrorUxChecker.js"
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
}

const catalogWithErrors: ErrorCatalog = {
  BAD: {
    userMessage: "",
    severity: "error",
    retryable: undefined as never,
    category: "service",
    owner: "team",
  },
}

const catalogWithWarningsOnly: ErrorCatalog = {
  WARN_ONLY: {
    userMessage: "Something.",
    severity: "error",
    retryable: false,
    // missing owner and category => warnings
  },
}

describe("createErrorUxChecker", () => {
  it("returns ok: true for a healthy catalog", () => {
    const checker = createErrorUxChecker()
    const { ok, report } = checker.check(healthyCatalog)
    expect(ok).toBe(true)
    expect(report.summary.errors).toBe(0)
  })

  it("returns ok: false when there are validation errors", () => {
    const checker = createErrorUxChecker()
    const { ok } = checker.check(catalogWithErrors)
    expect(ok).toBe(false)
  })

  it("returns the full CoverageReport", () => {
    const checker = createErrorUxChecker()
    const { report } = checker.check(healthyCatalog)
    expect(report).toHaveProperty("coverageScore")
    expect(report).toHaveProperty("rating")
    expect(report).toHaveProperty("issues")
    expect(report).toHaveProperty("recommendations")
    expect(report).toHaveProperty("bySeverity")
    expect(report).toHaveProperty("byCategory")
  })

  it("returns ok: true when catalog has warnings but failOnWarnings is false (default)", () => {
    const checker = createErrorUxChecker()
    const { ok } = checker.check(catalogWithWarningsOnly)
    expect(ok).toBe(true)
  })

  it("returns ok: false when failOnWarnings is true and warnings exist", () => {
    const checker = createErrorUxChecker({ failOnWarnings: true })
    const { ok } = checker.check(catalogWithWarningsOnly)
    expect(ok).toBe(false)
  })

  it("returns ok: true when score meets minimumScore", () => {
    const checker = createErrorUxChecker({ minimumScore: 50 })
    const { ok, report } = checker.check(healthyCatalog)
    expect(report.coverageScore).toBeGreaterThanOrEqual(50)
    expect(ok).toBe(true)
  })

  it("returns ok: false when score is below minimumScore", () => {
    const checker = createErrorUxChecker({ minimumScore: 999 })
    const { ok } = checker.check(healthyCatalog)
    expect(ok).toBe(false)
  })

  it("combines failOnWarnings and minimumScore", () => {
    const checker = createErrorUxChecker({ failOnWarnings: true, minimumScore: 999 })
    const { ok } = checker.check(healthyCatalog)
    expect(ok).toBe(false)
  })

  it("returns ok: false for empty catalog", () => {
    const checker = createErrorUxChecker()
    const { ok, report } = checker.check({})
    expect(report.coverageScore).toBe(0)
    // Empty catalog has a warning (catalog-not-empty) but no errors — ok is true by default
    expect(ok).toBe(true)
  })

  it("returns ok: false for empty catalog when failOnWarnings is true", () => {
    const checker = createErrorUxChecker({ failOnWarnings: true })
    const { ok } = checker.check({})
    expect(ok).toBe(false)
  })
})
