import type { CoverageReport } from "../types.js"

export function formatCoverageReportAsText(report: CoverageReport): string {
  const lines: string[] = []

  lines.push("API Error UX Coverage Report")
  lines.push("=".repeat(40))
  lines.push("")
  lines.push(`Score: ${report.coverageScore}/100 — ${report.rating}`)
  lines.push("")
  lines.push(`Total errors:      ${report.totalErrors}`)
  lines.push(`Active errors:     ${report.activeErrors}`)
  lines.push(`Deprecated errors: ${report.deprecatedErrors}`)
  lines.push("")

  if (report.issues.length > 0) {
    lines.push("Issues:")
    for (const issue of report.issues) {
      lines.push(`  [${issue.severity}] ${issue.code}: ${issue.message}`)
    }
    lines.push("")
  } else {
    lines.push("No issues found.")
    lines.push("")
  }

  if (report.recommendations.length > 0) {
    lines.push("Recommendations:")
    for (const rec of report.recommendations) {
      lines.push(`  - ${rec}`)
    }
    lines.push("")
  }

  return lines.join("\n")
}
