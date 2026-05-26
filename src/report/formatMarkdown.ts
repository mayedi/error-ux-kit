import type { CoverageReport } from "../types.js"

export function formatCoverageReportAsMarkdown(report: CoverageReport): string {
  const lines: string[] = []

  lines.push("# API Error UX Coverage Report")
  lines.push("")
  lines.push(`**Score:** ${report.coverageScore}/100 — \`${report.rating}\``)
  lines.push("")
  lines.push(`_Generated at: ${report.generatedAt}_`)
  lines.push("")

  lines.push("## Summary")
  lines.push("")
  lines.push("| Metric | Value |")
  lines.push("| --- | --- |")
  lines.push(`| Total errors | ${report.totalErrors} |`)
  lines.push(`| Active errors | ${report.activeErrors} |`)
  lines.push(`| Deprecated errors | ${report.deprecatedErrors} |`)
  lines.push(`| Validation errors | ${report.summary.errors} |`)
  lines.push(`| Validation warnings | ${report.summary.warnings} |`)
  lines.push(`| Missing owners | ${report.summary.missingOwners} |`)
  lines.push(`| Missing categories | ${report.summary.missingCategories} |`)
  lines.push("")

  lines.push("## Issues")
  lines.push("")

  if (report.issues.length > 0) {
    lines.push("| Code | Severity | Rule | Message |")
    lines.push("| --- | --- | --- | --- |")
    for (const issue of report.issues) {
      lines.push(
        `| \`${issue.code}\` | ${issue.severity} | \`${issue.rule}\` | ${issue.message} |`,
      )
    }
  } else {
    lines.push("No issues found.")
  }
  lines.push("")

  if (report.recommendations.length > 0) {
    lines.push("## Recommendations")
    lines.push("")
    for (const rec of report.recommendations) {
      lines.push(`- ${rec}`)
    }
    lines.push("")
  }

  lines.push("## Breakdown by Severity")
  lines.push("")
  lines.push("| Severity | Count |")
  lines.push("| --- | --- |")
  for (const [severity, count] of Object.entries(report.bySeverity)) {
    lines.push(`| ${severity} | ${count} |`)
  }
  lines.push("")

  lines.push("## Breakdown by Category")
  lines.push("")
  const categoryEntries = Object.entries(report.byCategory).filter(([, count]) => count > 0)
  if (categoryEntries.length > 0) {
    lines.push("| Category | Count |")
    lines.push("| --- | --- |")
    for (const [category, count] of categoryEntries) {
      lines.push(`| ${category} | ${count} |`)
    }
  } else {
    lines.push("_No category data available._")
  }
  lines.push("")

  return lines.join("\n")
}
