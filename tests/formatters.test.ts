import { describe, it, expect } from "vitest"
import { formatCoverageReportAsText } from "../src/report/formatText.js"
import { formatCoverageReportAsMarkdown } from "../src/report/formatMarkdown.js"
import { generateCoverageReport } from "../src/report/generateCoverageReport.js"
import type { ErrorCatalog } from "../src/types.js"

const healthyCatalog: ErrorCatalog = {
  PAYMENT_FAILED: {
    userMessage: "Payment failed.",
    severity: "error",
    retryable: true,
    category: "payment",
    owner: "checkout",
    actionLabel: "Try again",
    supportMessage: "Contact bank.",
  },
}

const problemCatalog: ErrorCatalog = {
  BAD_ERROR: {
    userMessage: "msg",
    severity: "error",
    retryable: false,
    // no owner, no category
  },
  CRITICAL_MISSING: {
    userMessage: "Critical.",
    severity: "critical",
    retryable: true,
    owner: "platform",
    category: "service",
    // no supportMessage
  },
}

describe("formatCoverageReportAsText", () => {
  it("includes the score", () => {
    const report = generateCoverageReport(healthyCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain(`${report.coverageScore}/100`)
  })

  it("includes the rating", () => {
    const report = generateCoverageReport(healthyCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain(report.rating)
  })

  it("shows 'No issues found' for a clean catalog", () => {
    const report = generateCoverageReport(healthyCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain("No issues found")
  })

  it("includes issues when they exist", () => {
    const report = generateCoverageReport(problemCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain("[warning]")
  })

  it("includes recommendations when present", () => {
    const report = generateCoverageReport(problemCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain("Recommendations:")
  })

  it("includes total/active/deprecated counts", () => {
    const report = generateCoverageReport(healthyCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain("Total errors:")
    expect(text).toContain("Active errors:")
    expect(text).toContain("Deprecated errors:")
  })

  it("includes healthy catalog recommendation", () => {
    const report = generateCoverageReport(healthyCatalog)
    const text = formatCoverageReportAsText(report)
    expect(text).toContain("Recommendations:")
  })
})

describe("formatCoverageReportAsMarkdown", () => {
  it("includes a top-level heading", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("# API Error UX Coverage Report")
  })

  it("includes the score and rating", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain(`${report.coverageScore}/100`)
    expect(md).toContain(report.rating)
  })

  it("includes a summary table", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("| Total errors |")
    expect(md).toContain("| Active errors |")
  })

  it("includes an issues table when issues exist", () => {
    const report = generateCoverageReport(problemCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("| Code | Severity | Rule | Message |")
  })

  it("shows 'No issues found' when catalog is clean", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("No issues found")
  })

  it("includes a recommendations section when present", () => {
    const report = generateCoverageReport(problemCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("## Recommendations")
  })

  it("includes severity breakdown", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("## Breakdown by Severity")
  })

  it("includes category breakdown", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md).toContain("## Breakdown by Category")
  })

  it("produces valid markdown with no issues in catalog", () => {
    const report = generateCoverageReport(healthyCatalog)
    const md = formatCoverageReportAsMarkdown(report)
    expect(md.length).toBeGreaterThan(100)
    expect(md).toContain("#")
    expect(md).toContain("|")
  })
})
