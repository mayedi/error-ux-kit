export type ErrorSeverity = "info" | "warning" | "error" | "critical"

export type ErrorCategory =
  | "validation"
  | "authentication"
  | "authorization"
  | "payment"
  | "network"
  | "service"
  | "business-rule"
  | "rate-limit"
  | "unknown"

export type ErrorCatalogEntry = {
  userMessage: string
  severity: ErrorSeverity
  retryable: boolean
  category?: ErrorCategory
  owner?: string
  supportMessage?: string
  developerMessage?: string
  docsUrl?: string
  actionLabel?: string
  fallbackCode?: string
  tags?: string[]
  deprecated?: boolean
}

export type ErrorCatalog = Record<string, ErrorCatalogEntry>

export type ApiErrorInput =
  | string
  | Error
  | {
      code?: string
      errorCode?: string
      type?: string
      message?: string
      status?: number
      statusCode?: number
      details?: unknown
      response?: {
        status?: number
        data?: {
          code?: string
          errorCode?: string
          message?: string
          errors?: unknown
        }
      }
    }
  | unknown

export type NormalizedApiError = {
  code: string
  message?: string
  status?: number
  raw: unknown
}

export type MappedUxError = {
  code: string
  known: boolean
  userMessage: string
  severity: ErrorSeverity
  retryable: boolean
  category?: ErrorCategory
  owner?: string
  supportMessage?: string
  developerMessage?: string
  docsUrl?: string
  actionLabel?: string
  status?: number
  originalMessage?: string
  raw: unknown
}

export type ValidationSeverity = "warning" | "error"

export type ValidationIssue = {
  code: string
  severity: ValidationSeverity
  message: string
  path?: string
  rule: string
}

export type CoverageReport = {
  generatedAt: string
  totalErrors: number
  activeErrors: number
  deprecatedErrors: number
  coverageScore: number
  rating: "excellent" | "good" | "needs-improvement" | "poor"
  issues: ValidationIssue[]
  summary: {
    errors: number
    warnings: number
    missingUserMessages: number
    missingOwners: number
    missingCategories: number
    retryableWithoutAction: number
    criticalWithoutSupportMessage: number
    deprecatedCount: number
  }
  bySeverity: Record<ErrorSeverity, number>
  byCategory: Record<ErrorCategory, number>
  recommendations: string[]
}

export type CoverageReportOptions = {
  validation?: ValidationOptions
}

export type ValidationOptions = {
  requireOwner?: boolean
  requireCategory?: boolean
  requireSupportMessageForCritical?: boolean
  requireActionForRetryable?: boolean
  allowDeprecated?: boolean
}

export type FallbackUxErrorOptions = {
  userMessage?: string
  severity?: ErrorSeverity
  retryable?: boolean
  category?: ErrorCategory
}

export type ErrorUxCheckerOptions = {
  failOnWarnings?: boolean
  minimumScore?: number
}
