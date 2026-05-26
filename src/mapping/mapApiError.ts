import type { ApiErrorInput, ErrorCatalog, FallbackUxErrorOptions, MappedUxError } from "../types.js"
import { normalizeApiError } from "./normalizeApiError.js"
import { createFallbackUxError } from "./createFallbackUxError.js"

export function mapApiError(
  input: ApiErrorInput,
  catalog: ErrorCatalog,
  options?: { fallback?: FallbackUxErrorOptions },
): MappedUxError {
  const normalized = normalizeApiError(input)
  const entry = catalog[normalized.code]

  if (entry !== undefined) {
    const result: MappedUxError = {
      code: normalized.code,
      known: true,
      userMessage: entry.userMessage,
      severity: entry.severity,
      retryable: entry.retryable,
      raw: normalized.raw,
    }

    if (entry.category !== undefined) result.category = entry.category
    if (entry.owner !== undefined) result.owner = entry.owner
    if (entry.supportMessage !== undefined) result.supportMessage = entry.supportMessage
    if (entry.developerMessage !== undefined) result.developerMessage = entry.developerMessage
    if (entry.docsUrl !== undefined) result.docsUrl = entry.docsUrl
    if (entry.actionLabel !== undefined) result.actionLabel = entry.actionLabel
    if (normalized.status !== undefined) result.status = normalized.status
    if (normalized.message !== undefined) result.originalMessage = normalized.message

    return result
  }

  return createFallbackUxError(normalized, options?.fallback)
}
