import { describe, it, expect } from "vitest"
import { normalizeApiError } from "../src/mapping/normalizeApiError.js"

describe("normalizeApiError", () => {
  it("handles a plain string", () => {
    const result = normalizeApiError("something went wrong")
    expect(result.code).toBe("UNKNOWN_ERROR")
    expect(result.message).toBe("something went wrong")
    expect(result.raw).toBe("something went wrong")
  })

  it("uses UNKNOWN_ERROR for an empty string", () => {
    const result = normalizeApiError("")
    expect(result.code).toBe("UNKNOWN_ERROR")
    expect(result.message).toBeUndefined()
  })

  it("handles an Error instance", () => {
    const err = new Error("network failure")
    const result = normalizeApiError(err)
    expect(result.code).toBe("UNKNOWN_ERROR")
    expect(result.message).toBe("network failure")
    expect(result.raw).toBe(err)
  })

  it("handles an Error with a custom code property", () => {
    const err = Object.assign(new Error("card declined"), { code: "PAYMENT_FAILED" })
    const result = normalizeApiError(err)
    expect(result.code).toBe("PAYMENT_FAILED")
    expect(result.message).toBe("card declined")
  })

  it("handles an Error with an errorCode property", () => {
    const err = Object.assign(new Error("expired"), { errorCode: "COUPON_EXPIRED" })
    const result = normalizeApiError(err)
    expect(result.code).toBe("COUPON_EXPIRED")
  })

  it("extracts code from an object with code field", () => {
    const result = normalizeApiError({ code: "SERVICE_DOWN", message: "unavailable" })
    expect(result.code).toBe("SERVICE_DOWN")
    expect(result.message).toBe("unavailable")
  })

  it("extracts errorCode when no code field", () => {
    const result = normalizeApiError({ errorCode: "RATE_LIMIT", message: "too many requests" })
    expect(result.code).toBe("RATE_LIMIT")
    expect(result.message).toBe("too many requests")
  })

  it("extracts type as fallback code", () => {
    const result = normalizeApiError({ type: "AUTH_ERROR", message: "unauthorized" })
    expect(result.code).toBe("AUTH_ERROR")
  })

  it("extracts status from status field", () => {
    const result = normalizeApiError({ code: "NOT_FOUND", status: 404 })
    expect(result.status).toBe(404)
  })

  it("extracts status from statusCode field", () => {
    const result = normalizeApiError({ code: "FORBIDDEN", statusCode: 403 })
    expect(result.status).toBe(403)
  })

  it("extracts status from response.status", () => {
    const result = normalizeApiError({ response: { status: 500 } })
    expect(result.status).toBe(500)
  })

  it("extracts code from response.data.code", () => {
    const result = normalizeApiError({ response: { data: { code: "PAYMENT_FAILED" }, status: 402 } })
    expect(result.code).toBe("PAYMENT_FAILED")
    expect(result.status).toBe(402)
  })

  it("extracts errorCode from response.data.errorCode", () => {
    const result = normalizeApiError({
      response: { data: { errorCode: "COUPON_EXPIRED" } },
    })
    expect(result.code).toBe("COUPON_EXPIRED")
  })

  it("prefers direct code over response.data.code", () => {
    const result = normalizeApiError({
      code: "DIRECT_CODE",
      response: { data: { code: "NESTED_CODE" } },
    })
    expect(result.code).toBe("DIRECT_CODE")
  })

  it("handles null gracefully", () => {
    const result = normalizeApiError(null)
    expect(result.code).toBe("UNKNOWN_ERROR")
    expect(result.raw).toBeNull()
  })

  it("handles undefined gracefully", () => {
    const result = normalizeApiError(undefined)
    expect(result.code).toBe("UNKNOWN_ERROR")
    expect(result.raw).toBeUndefined()
  })

  it("handles a number gracefully", () => {
    const result = normalizeApiError(42 as unknown)
    expect(result.code).toBe("UNKNOWN_ERROR")
    expect(result.raw).toBe(42)
  })

  it("handles a boolean gracefully", () => {
    const result = normalizeApiError(false as unknown)
    expect(result.code).toBe("UNKNOWN_ERROR")
  })

  it("handles an array gracefully", () => {
    const result = normalizeApiError(["a", "b"] as unknown)
    expect(result.code).toBe("UNKNOWN_ERROR")
  })

  it("preserves raw input", () => {
    const raw = { code: "ERR", status: 500 }
    const result = normalizeApiError(raw)
    expect(result.raw).toBe(raw)
  })
})
