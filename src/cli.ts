import { pathToFileURL } from "url"
import { resolve } from "path"
import { createErrorUxChecker } from "./checker/createErrorUxChecker.js"
import { formatCoverageReportAsText } from "./report/formatText.js"
import { formatCoverageReportAsMarkdown } from "./report/formatMarkdown.js"
import type { ErrorCatalog } from "./types.js"

const USAGE = `
Usage: error-ux-kit check <path-to-catalog> [options]

Options:
  --format text|markdown|json   Output format (default: text)
  --min-score <number>          Fail if coverage score is below this threshold
  --fail-on-warnings            Exit 1 if any warnings exist

Examples:
  error-ux-kit check ./src/errorCatalog.ts
  error-ux-kit check ./src/errorCatalog.js --format markdown
  error-ux-kit check ./src/errorCatalog.js --min-score 80 --fail-on-warnings
`.trim()

async function main(): Promise<void> {
  const args = process.argv.slice(2)

  if (args.length === 0 || args[0] !== "check") {
    console.error(USAGE)
    process.exit(1)
  }

  const filePath = args[1]
  if (!filePath) {
    console.error("Error: No catalog file path provided.\n")
    console.error(USAGE)
    process.exit(1)
  }

  let format: "text" | "markdown" | "json" = "text"
  let minScore: number | undefined
  let failOnWarnings = false

  for (let i = 2; i < args.length; i++) {
    const arg = args[i]
    if (arg === "--format") {
      const f = args[i + 1]
      if (f === "text" || f === "markdown" || f === "json") {
        format = f
        i++
      } else {
        console.error(`Error: --format must be one of: text, markdown, json`)
        process.exit(1)
      }
    } else if (arg === "--min-score") {
      const raw = args[i + 1]
      if (raw === undefined) {
        console.error("Error: --min-score requires a numeric value.")
        process.exit(1)
      }
      const parsed = Number(raw)
      if (Number.isNaN(parsed)) {
        console.error(`Error: --min-score must be a number, got: ${raw}`)
        process.exit(1)
      }
      minScore = parsed
      i++
    } else if (arg === "--fail-on-warnings") {
      failOnWarnings = true
    }
  }

  const absolutePath = resolve(process.cwd(), filePath)
  let mod: unknown

  try {
    mod = await import(pathToFileURL(absolutePath).href)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`Error: Could not load catalog file: ${filePath}`)
    console.error(message)
    if (filePath.endsWith(".ts")) {
      console.error("\nHint: To load TypeScript files directly, run the CLI via tsx:")
      console.error(`  npx tsx node_modules/.bin/error-ux-kit check ${filePath}`)
    }
    process.exit(1)
  }

  const catalog = extractCatalog(mod)

  if (catalog === undefined) {
    console.error("Error: Could not find an error catalog in the loaded file.")
    console.error(
      "Export a catalog as: default export, `export const errorCatalog`, or `export const catalog`",
    )
    process.exit(1)
  }

  const checker = createErrorUxChecker({ failOnWarnings, minimumScore: minScore })
  const { ok, report } = checker.check(catalog)

  if (format === "json") {
    console.log(JSON.stringify(report, null, 2))
  } else if (format === "markdown") {
    console.log(formatCoverageReportAsMarkdown(report))
  } else {
    console.log(formatCoverageReportAsText(report))
  }

  process.exit(ok ? 0 : 1)
}

function extractCatalog(mod: unknown): ErrorCatalog | undefined {
  if (mod === null || typeof mod !== "object") return undefined
  const m = mod as Record<string, unknown>

  const candidates = [m["default"], m["errorCatalog"], m["catalog"]]

  for (const candidate of candidates) {
    if (candidate !== null && typeof candidate === "object" && !Array.isArray(candidate)) {
      return candidate as ErrorCatalog
    }
  }

  return undefined
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err)
  console.error("Unexpected error:", message)
  process.exit(1)
})
