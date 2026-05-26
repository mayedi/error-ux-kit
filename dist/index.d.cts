type ErrorSeverity = "info" | "warning" | "error" | "critical";
type ErrorCategory = "validation" | "authentication" | "authorization" | "payment" | "network" | "service" | "business-rule" | "rate-limit" | "unknown";
type ErrorCatalogEntry = {
    userMessage: string;
    severity: ErrorSeverity;
    retryable: boolean;
    category?: ErrorCategory;
    owner?: string;
    supportMessage?: string;
    developerMessage?: string;
    docsUrl?: string;
    actionLabel?: string;
    fallbackCode?: string;
    tags?: string[];
    deprecated?: boolean;
};
type ErrorCatalog = Record<string, ErrorCatalogEntry>;
type ApiErrorInput = string | Error | {
    code?: string;
    errorCode?: string;
    type?: string;
    message?: string;
    status?: number;
    statusCode?: number;
    details?: unknown;
    response?: {
        status?: number;
        data?: {
            code?: string;
            errorCode?: string;
            message?: string;
            errors?: unknown;
        };
    };
} | unknown;
type NormalizedApiError = {
    code: string;
    message?: string;
    status?: number;
    raw: unknown;
};
type MappedUxError = {
    code: string;
    known: boolean;
    userMessage: string;
    severity: ErrorSeverity;
    retryable: boolean;
    category?: ErrorCategory;
    owner?: string;
    supportMessage?: string;
    developerMessage?: string;
    docsUrl?: string;
    actionLabel?: string;
    status?: number;
    originalMessage?: string;
    raw: unknown;
};
type ValidationSeverity = "warning" | "error";
type ValidationIssue = {
    code: string;
    severity: ValidationSeverity;
    message: string;
    path?: string;
    rule: string;
};
type CoverageReport = {
    generatedAt: string;
    totalErrors: number;
    activeErrors: number;
    deprecatedErrors: number;
    coverageScore: number;
    rating: "excellent" | "good" | "needs-improvement" | "poor";
    issues: ValidationIssue[];
    summary: {
        errors: number;
        warnings: number;
        missingUserMessages: number;
        missingOwners: number;
        missingCategories: number;
        retryableWithoutAction: number;
        criticalWithoutSupportMessage: number;
        deprecatedCount: number;
    };
    bySeverity: Record<ErrorSeverity, number>;
    byCategory: Record<ErrorCategory, number>;
    recommendations: string[];
};
type CoverageReportOptions = {
    validation?: ValidationOptions;
};
type ValidationOptions = {
    requireOwner?: boolean;
    requireCategory?: boolean;
    requireSupportMessageForCritical?: boolean;
    requireActionForRetryable?: boolean;
    allowDeprecated?: boolean;
};
type FallbackUxErrorOptions = {
    userMessage?: string;
    severity?: ErrorSeverity;
    retryable?: boolean;
    category?: ErrorCategory;
};
type ErrorUxCheckerOptions = {
    failOnWarnings?: boolean;
    minimumScore?: number;
};

declare function defineErrorCatalog<T extends ErrorCatalog>(catalog: T): T;

declare function normalizeApiError(input: ApiErrorInput): NormalizedApiError;

declare function createFallbackUxError(normalizedError: NormalizedApiError, options?: FallbackUxErrorOptions): MappedUxError;

declare function mapApiError(input: ApiErrorInput, catalog: ErrorCatalog, options?: {
    fallback?: FallbackUxErrorOptions;
}): MappedUxError;

declare function validateErrorCatalog(catalog: ErrorCatalog, options?: ValidationOptions): ValidationIssue[];

declare function generateCoverageReport(catalog: ErrorCatalog, options?: CoverageReportOptions): CoverageReport;

declare function formatCoverageReportAsText(report: CoverageReport): string;

declare function formatCoverageReportAsMarkdown(report: CoverageReport): string;

declare function createErrorUxChecker(options?: ErrorUxCheckerOptions): {
    check(catalog: ErrorCatalog): {
        ok: boolean;
        report: CoverageReport;
    };
};

export { type ApiErrorInput, type CoverageReport, type CoverageReportOptions, type ErrorCatalog, type ErrorCatalogEntry, type ErrorCategory, type ErrorSeverity, type ErrorUxCheckerOptions, type FallbackUxErrorOptions, type MappedUxError, type NormalizedApiError, type ValidationIssue, type ValidationOptions, type ValidationSeverity, createErrorUxChecker, createFallbackUxError, defineErrorCatalog, formatCoverageReportAsMarkdown, formatCoverageReportAsText, generateCoverageReport, mapApiError, normalizeApiError, validateErrorCatalog };
