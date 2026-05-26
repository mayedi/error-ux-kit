import { describe, it, expect } from "vitest"
import { validateErrorCatalog } from "../src/validation/validateErrorCatalog.js"

describe("validateErrorCatalog", () => {
  it("returns no issues for a valid catalog", () => {
    const issues = validateErrorCatalog({
      PAYMENT_FAILED: {
        userMessage: "Payment failed.",
        severity: "error",
        retryable: true,
        category: "payment",
        owner: "checkout",
      },
    })
    expect(issues).toHaveLength(0)
  })

  it("returns a warning for an empty catalog", () => {
    const issues = validateErrorCatalog({})
    expect(issues).toHaveLength(1)
    expect(issues[0]?.severity).toBe("warning")
    expect(issues[0]?.rule).toBe("catalog-not-empty")
  })

  it("returns an error for missing userMessage", () => {
    const issues = validateErrorCatalog({
      BAD: {
        userMessage: "",
        severity: "error",
        retryable: false,
        category: "service",
        owner: "team",
      },
    })
    const found = issues.find((i) => i.rule === "require-user-message")
    expect(found).toBeDefined()
    expect(found?.severity).toBe("error")
  })

  it("returns an error for missing severity", () => {
    const issues = validateErrorCatalog({
      BAD: {
        userMessage: "msg",
        severity: "" as never,
        retryable: false,
        category: "service",
        owner: "team",
      },
    })
    const found = issues.find((i) => i.rule === "require-severity")
    expect(found).toBeDefined()
    expect(found?.severity).toBe("error")
  })

  it("returns an error for invalid severity value", () => {
    const issues = validateErrorCatalog({
      BAD: {
        userMessage: "msg",
        severity: "SUPER_CRITICAL" as never,
        retryable: false,
        category: "service",
        owner: "team",
      },
    })
    expect(issues.find((i) => i.rule === "require-severity")).toBeDefined()
  })

  it("returns an error for missing retryable", () => {
    const issues = validateErrorCatalog({
      BAD: {
        userMessage: "msg",
        severity: "error",
        retryable: undefined as never,
        category: "service",
        owner: "team",
      },
    })
    expect(issues.find((i) => i.rule === "require-retryable")).toBeDefined()
  })

  it("returns a warning for missing owner when requireOwner is true (default)", () => {
    const issues = validateErrorCatalog({
      BAD: { userMessage: "msg", severity: "error", retryable: false, category: "service" },
    })
    expect(issues.find((i) => i.rule === "require-owner")).toBeDefined()
    expect(issues.find((i) => i.rule === "require-owner")?.severity).toBe("warning")
  })

  it("does not warn about missing owner when requireOwner is false", () => {
    const issues = validateErrorCatalog(
      { BAD: { userMessage: "msg", severity: "error", retryable: false, category: "service" } },
      { requireOwner: false },
    )
    expect(issues.find((i) => i.rule === "require-owner")).toBeUndefined()
  })

  it("returns a warning for missing category when requireCategory is true (default)", () => {
    const issues = validateErrorCatalog({
      BAD: { userMessage: "msg", severity: "error", retryable: false, owner: "team" },
    })
    expect(issues.find((i) => i.rule === "require-category")).toBeDefined()
    expect(issues.find((i) => i.rule === "require-category")?.severity).toBe("warning")
  })

  it("does not warn about missing category when requireCategory is false", () => {
    const issues = validateErrorCatalog(
      { BAD: { userMessage: "msg", severity: "error", retryable: false, owner: "team" } },
      { requireCategory: false },
    )
    expect(issues.find((i) => i.rule === "require-category")).toBeUndefined()
  })

  it("warns when critical entry is missing supportMessage", () => {
    const issues = validateErrorCatalog({
      CRITICAL_ERROR: {
        userMessage: "System down.",
        severity: "critical",
        retryable: true,
        category: "service",
        owner: "platform",
      },
    })
    expect(issues.find((i) => i.rule === "critical-require-support-message")).toBeDefined()
  })

  it("does not warn about missing supportMessage when disabled", () => {
    const issues = validateErrorCatalog(
      {
        CRITICAL_ERROR: {
          userMessage: "System down.",
          severity: "critical",
          retryable: true,
          category: "service",
          owner: "platform",
        },
      },
      { requireSupportMessageForCritical: false },
    )
    expect(issues.find((i) => i.rule === "critical-require-support-message")).toBeUndefined()
  })

  it("warns about retryable without actionLabel when option is enabled", () => {
    const issues = validateErrorCatalog(
      {
        RETRY_ME: {
          userMessage: "Try again.",
          severity: "error",
          retryable: true,
          category: "network",
          owner: "platform",
        },
      },
      { requireActionForRetryable: true },
    )
    expect(issues.find((i) => i.rule === "retryable-require-action-label")).toBeDefined()
  })

  it("does not warn about retryable without actionLabel by default", () => {
    const issues = validateErrorCatalog({
      RETRY_ME: {
        userMessage: "Try again.",
        severity: "error",
        retryable: true,
        category: "network",
        owner: "platform",
      },
    })
    expect(issues.find((i) => i.rule === "retryable-require-action-label")).toBeUndefined()
  })

  it("warns for an invalid docsUrl", () => {
    const issues = validateErrorCatalog({
      DOC_ERROR: {
        userMessage: "Docs error.",
        severity: "error",
        retryable: false,
        category: "service",
        owner: "team",
        docsUrl: "ftp://not-valid.com",
      },
    })
    expect(issues.find((i) => i.rule === "valid-docs-url")).toBeDefined()
    expect(issues.find((i) => i.rule === "valid-docs-url")?.severity).toBe("warning")
  })

  it("does not warn for a valid https docsUrl", () => {
    const issues = validateErrorCatalog({
      OK: {
        userMessage: "msg",
        severity: "error",
        retryable: false,
        category: "service",
        owner: "team",
        docsUrl: "https://docs.example.com",
      },
    })
    expect(issues.find((i) => i.rule === "valid-docs-url")).toBeUndefined()
  })

  it("skips active validation rules for deprecated entries", () => {
    const issues = validateErrorCatalog({
      OLD_ERROR: {
        userMessage: "",
        severity: "error",
        retryable: false,
        deprecated: true,
      },
    })
    expect(issues.find((i) => i.rule === "require-user-message")).toBeUndefined()
    expect(issues.find((i) => i.rule === "require-owner")).toBeUndefined()
    expect(issues.find((i) => i.rule === "require-category")).toBeUndefined()
  })

  it("warns about deprecated entries when allowDeprecated is false", () => {
    const issues = validateErrorCatalog(
      {
        OLD_ERROR: {
          userMessage: "Old.",
          severity: "warning",
          retryable: false,
          deprecated: true,
        },
      },
      { allowDeprecated: false },
    )
    expect(issues.find((i) => i.rule === "no-deprecated")).toBeDefined()
  })

  it("does not warn about deprecated entries when allowDeprecated is true (default)", () => {
    const issues = validateErrorCatalog({
      OLD_ERROR: {
        userMessage: "Old.",
        severity: "warning",
        retryable: false,
        deprecated: true,
      },
    })
    expect(issues.find((i) => i.rule === "no-deprecated")).toBeUndefined()
  })

  it("includes the error code in each issue", () => {
    const issues = validateErrorCatalog({
      MY_ERROR: {
        userMessage: "",
        severity: "error",
        retryable: false,
        category: "service",
        owner: "team",
      },
    })
    expect(issues.every((i) => i.code === "MY_ERROR" || i.code === "__catalog__")).toBe(true)
  })
})
