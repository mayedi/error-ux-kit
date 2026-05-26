import type { CoverageReport, ErrorCatalog, ErrorUxCheckerOptions } from "../types.js"
import { generateCoverageReport } from "../report/generateCoverageReport.js"

export function createErrorUxChecker(options?: ErrorUxCheckerOptions): {
  check(catalog: ErrorCatalog): { ok: boolean; report: CoverageReport }
} {
  return {
    check(catalog: ErrorCatalog): { ok: boolean; report: CoverageReport } {
      const report = generateCoverageReport(catalog)

      let ok = true

      if (report.summary.errors > 0) {
        ok = false
      }

      if (options?.failOnWarnings === true && report.summary.warnings > 0) {
        ok = false
      }

      if (
        options?.minimumScore !== undefined &&
        report.coverageScore < options.minimumScore
      ) {
        ok = false
      }

      return { ok, report }
    },
  }
}
