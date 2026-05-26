import type { CoverageReport, ValidationIssue } from "../types.js"
import { clamp } from "../utils/clamp.js"

type ScoreInput = {
  issues: ValidationIssue[]
  missingOwners: number
  missingCategories: number
  criticalWithoutSupportMessage: number
  retryableWithoutAction: number
  isEmpty: boolean
}

export function calculateCoverageScore(input: ScoreInput): number {
  if (input.isEmpty) return 0

  let score = 100

  for (const issue of input.issues) {
    if (issue.severity === "error") {
      score -= 15
    } else if (issue.severity === "warning") {
      score -= 5
    }
  }

  score -= input.missingOwners * 2
  score -= input.missingCategories * 2
  score -= input.criticalWithoutSupportMessage * 5
  score -= input.retryableWithoutAction * 3

  return clamp(score, 0, 100)
}

export function getRating(score: number): CoverageReport["rating"] {
  if (score >= 95) return "excellent"
  if (score >= 80) return "good"
  if (score >= 60) return "needs-improvement"
  return "poor"
}
