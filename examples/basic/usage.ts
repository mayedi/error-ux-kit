import {
  mapApiError,
  generateCoverageReport,
  formatCoverageReportAsMarkdown,
} from "../../src/index.js"
import { errorCatalog } from "./errorCatalog.js"

// --- Map a known API error ---

const knownError = mapApiError(
  { code: "PAYMENT_FAILED", message: "Stripe card_declined", status: 402 },
  errorCatalog,
)

console.log("Known error:")
console.log("  userMessage:", knownError.userMessage)
console.log("  severity:   ", knownError.severity)
console.log("  retryable:  ", knownError.retryable)
console.log("  known:      ", knownError.known)
console.log()

// --- Map an unknown API error ---

const unknownError = mapApiError(
  { code: "SOME_NEW_CODE", message: "unexpected backend condition", status: 500 },
  errorCatalog,
  { fallback: { userMessage: "An unexpected error occurred. Our team has been notified." } },
)

console.log("Unknown error:")
console.log("  userMessage:", unknownError.userMessage)
console.log("  known:      ", unknownError.known)
console.log()

// --- Generate a coverage report ---

const report = generateCoverageReport(errorCatalog)

console.log("Coverage report:")
console.log("  score:      ", report.coverageScore)
console.log("  rating:     ", report.rating)
console.log("  issues:     ", report.issues.length)
console.log()

// --- Markdown report (suitable for GitHub PR comments) ---

const markdown = formatCoverageReportAsMarkdown(report)
console.log(markdown)
