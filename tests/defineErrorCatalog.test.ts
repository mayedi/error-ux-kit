import { describe, it, expect } from "vitest"
import { defineErrorCatalog } from "../src/catalog/defineErrorCatalog.js"

describe("defineErrorCatalog", () => {
  it("returns the catalog unchanged", () => {
    const input = {
      PAYMENT_FAILED: {
        userMessage: "Payment failed.",
        severity: "error" as const,
        retryable: true,
      },
    }
    const result = defineErrorCatalog(input)
    expect(result).toBe(input)
  })

  it("preserves all entry fields", () => {
    const catalog = defineErrorCatalog({
      TEST_ERROR: {
        userMessage: "Something failed.",
        severity: "warning" as const,
        retryable: false,
        category: "validation" as const,
        owner: "team-a",
        supportMessage: "Contact support.",
        docsUrl: "https://docs.example.com",
        actionLabel: "Retry",
        tags: ["billing"],
        deprecated: false,
      },
    })
    const entry = catalog.TEST_ERROR
    expect(entry.userMessage).toBe("Something failed.")
    expect(entry.owner).toBe("team-a")
    expect(entry.tags).toEqual(["billing"])
  })

  it("preserves all keys", () => {
    const catalog = defineErrorCatalog({
      A: { userMessage: "A", severity: "info" as const, retryable: false },
      B: { userMessage: "B", severity: "error" as const, retryable: true },
    })
    expect(Object.keys(catalog)).toEqual(["A", "B"])
  })

  it("works with an empty catalog", () => {
    const catalog = defineErrorCatalog({})
    expect(catalog).toEqual({})
  })
})
