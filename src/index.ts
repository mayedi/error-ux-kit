export { defineErrorCatalog } from "./catalog/defineErrorCatalog.js"
export { normalizeApiError } from "./mapping/normalizeApiError.js"
export { createFallbackUxError } from "./mapping/createFallbackUxError.js"
export { mapApiError } from "./mapping/mapApiError.js"
export { validateErrorCatalog } from "./validation/validateErrorCatalog.js"
export { generateCoverageReport } from "./report/generateCoverageReport.js"
export { formatCoverageReportAsText } from "./report/formatText.js"
export { formatCoverageReportAsMarkdown } from "./report/formatMarkdown.js"
export { createErrorUxChecker } from "./checker/createErrorUxChecker.js"

export type {
  ApiErrorInput,
  NormalizedApiError,
  ErrorCatalog,
  ErrorCatalogEntry,
  MappedUxError,
  ErrorSeverity,
  ErrorCategory,
  ValidationIssue,
  ValidationSeverity,
  CoverageReport,
  CoverageReportOptions,
  FallbackUxErrorOptions,
  ErrorUxCheckerOptions,
  ValidationOptions,
} from "./types.js"
