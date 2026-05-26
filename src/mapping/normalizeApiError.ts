import type { ApiErrorInput, NormalizedApiError } from "../types.js"
import { isPlainObject } from "../utils/isPlainObject.js"

export function normalizeApiError(input: ApiErrorInput): NormalizedApiError {
  if (input === null || input === undefined) {
    return { code: "UNKNOWN_ERROR", raw: input }
  }

  if (typeof input === "string") {
    return { code: "UNKNOWN_ERROR", message: input || undefined, raw: input }
  }

  if (input instanceof Error) {
    const err = input as Error & { code?: unknown; errorCode?: unknown }
    const code =
      (typeof err.code === "string" && err.code.length > 0 ? err.code : null) ??
      (typeof err.errorCode === "string" && err.errorCode.length > 0
        ? err.errorCode
        : null) ??
      "UNKNOWN_ERROR"
    return { code, message: err.message || undefined, raw: input }
  }

  if (isPlainObject(input)) {
    const response = isPlainObject(input["response"]) ? input["response"] : undefined
    const data =
      response !== undefined && isPlainObject(response["data"])
        ? response["data"]
        : undefined

    let code = "UNKNOWN_ERROR"

    if (typeof input["code"] === "string" && input["code"].length > 0) {
      code = input["code"]
    } else if (typeof input["errorCode"] === "string" && input["errorCode"].length > 0) {
      code = input["errorCode"]
    } else if (typeof input["type"] === "string" && input["type"].length > 0) {
      code = input["type"]
    } else if (data !== undefined && typeof data["code"] === "string" && data["code"].length > 0) {
      code = data["code"]
    } else if (
      data !== undefined &&
      typeof data["errorCode"] === "string" &&
      data["errorCode"].length > 0
    ) {
      code = data["errorCode"]
    }

    let message: string | undefined
    if (typeof input["message"] === "string" && input["message"].length > 0) {
      message = input["message"]
    } else if (
      data !== undefined &&
      typeof data["message"] === "string" &&
      data["message"].length > 0
    ) {
      message = data["message"]
    }

    let status: number | undefined
    if (typeof input["status"] === "number") {
      status = input["status"]
    } else if (typeof input["statusCode"] === "number") {
      status = input["statusCode"]
    } else if (response !== undefined && typeof response["status"] === "number") {
      status = response["status"]
    }

    return { code, message, status, raw: input }
  }

  return { code: "UNKNOWN_ERROR", raw: input }
}
