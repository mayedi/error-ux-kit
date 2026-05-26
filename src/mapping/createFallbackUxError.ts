import type { FallbackUxErrorOptions, MappedUxError, NormalizedApiError } from "../types.js"

export function createFallbackUxError(
  normalizedError: NormalizedApiError,
  options?: FallbackUxErrorOptions,
): MappedUxError {
  const result: MappedUxError = {
    code: normalizedError.code,
    known: false,
    userMessage: options?.userMessage ?? "Something went wrong. Please try again.",
    severity: options?.severity ?? "error",
    retryable: options?.retryable ?? true,
    category: options?.category ?? "unknown",
    raw: normalizedError.raw,
  }

  if (normalizedError.status !== undefined) {
    result.status = normalizedError.status
  }

  if (normalizedError.message !== undefined) {
    result.originalMessage = normalizedError.message
  }

  return result
}
