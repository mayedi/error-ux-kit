import type { CoverageReport, ValidationIssue } from "../types.js"

export function generateRecommendations(
  summary: CoverageReport["summary"],
  issues: ValidationIssue[],
  rating: CoverageReport["rating"],
): string[] {
  const recommendations: string[] = []
  const hasInvalidDocsUrl = issues.some((i) => i.rule === "valid-docs-url")

  if (summary.missingUserMessages > 0) {
    recommendations.push(
      "Add user-facing messages for every active error to avoid generic fallback UX.",
    )
  }

  if (summary.missingOwners > 0) {
    recommendations.push(
      "Add owners to API errors so teams know who is responsible for maintaining the UX copy.",
    )
  }

  if (summary.missingCategories > 0) {
    recommendations.push(
      "Add categories to improve reporting and make error handling easier to reason about.",
    )
  }

  if (summary.criticalWithoutSupportMessage > 0) {
    recommendations.push(
      "Critical errors should include support guidance so customer-facing teams know what to do.",
    )
  }

  if (summary.retryableWithoutAction > 0) {
    recommendations.push(
      "Retryable errors should include action labels such as 'Try again' or 'Retry payment'.",
    )
  }

  if (hasInvalidDocsUrl) {
    recommendations.push(
      "Fix invalid docs URLs so engineers can quickly find operational context.",
    )
  }

  if (rating === "excellent" && recommendations.length === 0) {
    recommendations.push(
      "Catalog looks healthy. Continue reviewing new API errors during feature development.",
    )
  }

  return recommendations
}
