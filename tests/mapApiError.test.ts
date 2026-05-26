import { describe, it, expect } from "vitest"
import { mapApiError } from "../src/mapping/mapApiError.js"
import { defineErrorCatalog } from "../src/catalog/defineErrorCatalog.js"

const catalog = defineErrorCatalog({
  PAYMENT_FAILED: {
    userMessage: "Your payment could not be completed.",
    severity: "error" as const,
    retryable: true,
    category: "payment" as const,
    owner: "checkout",
    actionLabel: "Try again",
    supportMessage: "Contact bank.",
    docsUrl: "https://docs.example.com/payment-failed",
  },
  SESSION_EXPIRED: {
    userMessage: "Your session has expired. Please sign in again.",
    severity: "warning" as const,
    retryable: false,
    category: "authentication" as const,
    owner: "auth",
  },
})

describe("mapApiError", () => {
  it("returns a known UX error when code matches", () => {
    const result = mapApiError({ code: "PAYMENT_FAILED", status: 402 }, catalog)
    expect(result.known).toBe(true)
    expect(result.code).toBe("PAYMENT_FAILED")
    expect(result.userMessage).toBe("Your payment could not be completed.")
    expect(result.severity).toBe("error")
    expect(result.retryable).toBe(true)
    expect(result.category).toBe("payment")
    expect(result.owner).toBe("checkout")
    expect(result.actionLabel).toBe("Try again")
    expect(result.supportMessage).toBe("Contact bank.")
    expect(result.docsUrl).toBe("https://docs.example.com/payment-failed")
  })

  it("returns a fallback UX error for an unknown code", () => {
    const result = mapApiError({ code: "MYSTERY_ERROR" }, catalog)
    expect(result.known).toBe(false)
    expect(result.code).toBe("MYSTERY_ERROR")
    expect(result.userMessage).toBe("Something went wrong. Please try again.")
    expect(result.severity).toBe("error")
    expect(result.retryable).toBe(true)
    expect(result.category).toBe("unknown")
  })

  it("uses custom fallback options for unknown errors", () => {
    const result = mapApiError(
      { code: "UNKNOWN_CODE" },
      catalog,
      {
        fallback: {
          userMessage: "Custom fallback message.",
          severity: "critical",
          retryable: false,
          category: "network",
        },
      },
    )
    expect(result.known).toBe(false)
    expect(result.userMessage).toBe("Custom fallback message.")
    expect(result.severity).toBe("critical")
    expect(result.retryable).toBe(false)
    expect(result.category).toBe("network")
  })

  it("preserves status from the raw error", () => {
    const result = mapApiError({ code: "PAYMENT_FAILED", status: 402 }, catalog)
    expect(result.status).toBe(402)
  })

  it("preserves originalMessage from the raw error", () => {
    const result = mapApiError(
      { code: "PAYMENT_FAILED", message: "Stripe card_declined" },
      catalog,
    )
    expect(result.originalMessage).toBe("Stripe card_declined")
  })

  it("preserves raw input", () => {
    const raw = { code: "PAYMENT_FAILED" }
    const result = mapApiError(raw, catalog)
    expect(result.raw).toBe(raw)
  })

  it("does not throw for null input", () => {
    expect(() => mapApiError(null, catalog)).not.toThrow()
    const result = mapApiError(null, catalog)
    expect(result.known).toBe(false)
  })

  it("does not throw for undefined input", () => {
    expect(() => mapApiError(undefined, catalog)).not.toThrow()
  })

  it("does not throw for a number input", () => {
    expect(() => mapApiError(500 as unknown, catalog)).not.toThrow()
  })

  it("does not throw for an empty string", () => {
    expect(() => mapApiError("", catalog)).not.toThrow()
  })

  it("handles a plain string message as input", () => {
    const result = mapApiError("oops", catalog)
    expect(result.known).toBe(false)
    expect(result.originalMessage).toBe("oops")
  })

  it("maps known entry with no optional fields set", () => {
    const result = mapApiError({ code: "SESSION_EXPIRED" }, catalog)
    expect(result.known).toBe(true)
    expect(result.category).toBe("authentication")
    expect(result.actionLabel).toBeUndefined()
    expect(result.supportMessage).toBeUndefined()
    expect(result.docsUrl).toBeUndefined()
  })
})
