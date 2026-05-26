import type { ErrorCatalog } from "../types.js"

export function defineErrorCatalog<T extends ErrorCatalog>(catalog: T): T {
  return catalog
}
