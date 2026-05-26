# error-ux-kit

Map backend API errors to consistent, user-facing UX. Validate that every known error has proper messaging. Generate coverage reports for CI and product quality.

---

## The Problem

Backend APIs return error codes like `PAYMENT_FAILED`, `COUPON_EXPIRED`, and `SERVICE_UNAVAILABLE`. Frontend teams often handle these inconsistently, defaulting to generic messages like _"Something went wrong."_

`error-ux-kit` helps teams:

- Define a typed **error catalog** with UX metadata for each known error code
- **Map API errors** to safe user-facing messages and severity levels
- **Detect unknown errors** and apply configurable fallback UX
- **Validate catalog quality** — catch missing messages, owners, and categories before they reach users
- **Generate coverage reports** for CI, PR comments, or product review

---

## Installation

```bash
npm install error-ux-kit
```

---

## Quick Start

### 1. Define an error catalog

```ts
import { defineErrorCatalog } from "error-ux-kit"

export const errorCatalog = defineErrorCatalog({
  PAYMENT_FAILED: {
    userMessage: "Your payment could not be completed. Please try another card.",
    severity: "error",
    retryable: true,
    category: "payment",
    owner: "checkout",
    actionLabel: "Try again",
    supportMessage: "Ask the customer to check their card details or use another payment method.",
  },

  COUPON_EXPIRED: {
    userMessage: "This discount code has expired.",
    severity: "warning",
    retryable: false,
    category: "business-rule",
    owner: "growth",
  },

  SERVICE_UNAVAILABLE: {
    userMessage: "This service is temporarily unavailable. Please try again later.",
    severity: "critical",
    retryable: true,
    category: "service",
    owner: "platform",
    actionLabel: "Try again",
    supportMessage: "Check service status and retry once the service recovers.",
  },
})
```

### 2. Map API errors to UX

```ts
import { mapApiError } from "error-ux-kit"
import { errorCatalog } from "./errorCatalog"

// Handles any real-world error shape
const uxError = mapApiError(
  { code: "PAYMENT_FAILED", message: "Stripe card_declined", status: 402 },
  errorCatalog,
)

console.log(uxError.userMessage)  // "Your payment could not be completed. Please try another card."
console.log(uxError.severity)     // "error"
console.log(uxError.retryable)    // true
console.log(uxError.known)        // true
```

### 3. Handle unknown errors with a fallback

```ts
const uxError = mapApiError(
  { code: "SOME_NEW_BACKEND_CODE", status: 500 },
  errorCatalog,
  {
    fallback: {
      userMessage: "An unexpected error occurred. Our team has been notified.",
      severity: "error",
      retryable: false,
    },
  },
)

console.log(uxError.known)        // false
console.log(uxError.userMessage)  // "An unexpected error occurred. Our team has been notified."
```

### 4. Generate a coverage report

```ts
import { generateCoverageReport } from "error-ux-kit"

const report = generateCoverageReport(errorCatalog)

console.log(report.coverageScore)  // 0–100
console.log(report.rating)         // "excellent" | "good" | "needs-improvement" | "poor"
console.log(report.issues)         // array of ValidationIssue
console.log(report.recommendations)
```

---

## CLI

Validate a catalog file from the command line:

```bash
npx error-ux-kit check ./src/errorCatalog.js
```

### Options

```
--format text|markdown|json   Output format (default: text)
--min-score <number>          Fail if coverage score is below this threshold
--fail-on-warnings            Exit 1 if any warnings exist
```

### Examples

```bash
# Text output (default)
npx error-ux-kit check ./src/errorCatalog.js

# Markdown output (suitable for PR comments)
npx error-ux-kit check ./src/errorCatalog.js --format markdown

# JSON output (for custom tooling)
npx error-ux-kit check ./src/errorCatalog.js --format json

# Enforce a minimum score
npx error-ux-kit check ./src/errorCatalog.js --min-score 80

# Fail on any warning
npx error-ux-kit check ./src/errorCatalog.js --fail-on-warnings
```

> **Note:** The CLI loads compiled JavaScript files. For TypeScript source files during development, run through `tsx`:
> ```bash
> npx tsx node_modules/.bin/error-ux-kit check ./src/errorCatalog.ts
> ```

### CI Usage

Add to your CI pipeline to gate on catalog quality:

```yaml
# GitHub Actions example
- name: Check error catalog coverage
  run: npx error-ux-kit check ./dist/errorCatalog.js --min-score 80 --fail-on-warnings
```

Or via `package.json`:

```json
{
  "scripts": {
    "check-errors": "error-ux-kit check ./src/errorCatalog.js --min-score 80"
  }
}
```

---

## Programmatic Checker

Use `createErrorUxChecker` to run checks in tests or build scripts:

```ts
import { createErrorUxChecker } from "error-ux-kit"
import { errorCatalog } from "./errorCatalog"

const checker = createErrorUxChecker({
  failOnWarnings: true,
  minimumScore: 80,
})

const { ok, report } = checker.check(errorCatalog)

if (!ok) {
  console.error(formatCoverageReportAsText(report))
  process.exit(1)
}
```

---

## Validation Rules

`validateErrorCatalog` checks each active (non-deprecated) entry:

| Rule | Severity | Description |
| --- | --- | --- |
| `require-user-message` | error | Every entry must have a non-empty `userMessage` |
| `require-severity` | error | Every entry must have a valid `severity` |
| `require-retryable` | error | Every entry must have a boolean `retryable` |
| `require-owner` | warning | Entries should declare an `owner` team |
| `require-category` | warning | Entries should declare a `category` |
| `critical-require-support-message` | warning | Critical errors should include `supportMessage` |
| `retryable-require-action-label` | warning | Retryable errors should include `actionLabel` (opt-in) |
| `valid-docs-url` | warning | `docsUrl` must start with `http://` or `https://` |
| `catalog-not-empty` | warning | Catalog must contain at least one entry |
| `no-deprecated` | warning | Deprecated entries are warned about (opt-in) |

Default validation options:

```ts
{
  requireOwner: true,
  requireCategory: true,
  requireSupportMessageForCritical: true,
  requireActionForRetryable: false,   // opt-in
  allowDeprecated: true,
}
```

---

## Coverage Score

The coverage score runs from **0 to 100**:

| Deduction | Per |
| --- | --- |
| −15 | Each validation **error** |
| −5 | Each validation **warning** |
| −2 (additional) | Each entry missing an **owner** |
| −2 (additional) | Each entry missing a **category** |
| −5 (additional) | Each **critical** entry missing `supportMessage` |
| −3 (additional) | Each **retryable** entry missing `actionLabel` |

| Rating | Score |
| --- | --- |
| excellent | ≥ 95 |
| good | ≥ 80 |
| needs-improvement | ≥ 60 |
| poor | < 60 |

---

## Markdown Report Example

```ts
import { generateCoverageReport, formatCoverageReportAsMarkdown } from "error-ux-kit"

const report = generateCoverageReport(errorCatalog)
const markdown = formatCoverageReportAsMarkdown(report)

// Post to GitHub PR, Notion, Slack, etc.
console.log(markdown)
```

---

## TypeScript Support

All types are exported:

```ts
import type {
  ErrorCatalog,
  ErrorCatalogEntry,
  ErrorSeverity,
  ErrorCategory,
  ApiErrorInput,
  NormalizedApiError,
  MappedUxError,
  ValidationIssue,
  CoverageReport,
  CoverageReportOptions,
  FallbackUxErrorOptions,
  ErrorUxCheckerOptions,
} from "error-ux-kit"
```

The `defineErrorCatalog` function preserves literal key types, giving you autocomplete on catalog keys throughout your codebase.

---

## API Reference

| Export | Description |
| --- | --- |
| `defineErrorCatalog(catalog)` | Define a typed error catalog |
| `normalizeApiError(input)` | Normalize any error shape to `NormalizedApiError` |
| `mapApiError(input, catalog, opts?)` | Map an API error to a `MappedUxError` |
| `createFallbackUxError(normalized, opts?)` | Create a fallback UX error for unknown codes |
| `validateErrorCatalog(catalog, opts?)` | Validate a catalog and return issues |
| `generateCoverageReport(catalog, opts?)` | Generate a full `CoverageReport` |
| `formatCoverageReportAsText(report)` | Format report as terminal-readable text |
| `formatCoverageReportAsMarkdown(report)` | Format report as Markdown |
| `createErrorUxChecker(opts?)` | Create a checker with pass/fail logic |

---

## Limitations

- This package does **not** detect backend errors automatically — it requires teams to maintain an error catalog.
- It does **not** replace monitoring tools like Sentry, Datadog, or similar.
- Coverage scores are based on **catalog quality**, not production error frequency.
- Recommendations are **heuristic** — they're based on what's missing, not on impact to users.
- The CLI requires **compiled JavaScript** catalog files unless run via `tsx`.

---

## Roadmap

- OpenAPI error-code import
- Zod schema integration
- React helper hook (`useApiError`)
- i18n / locale support
- GitHub PR comment reporter
- Unknown error telemetry adapter
- Catalog diff reports (new/removed codes between versions)
- Owner/team-based reports

---

## License

MIT
