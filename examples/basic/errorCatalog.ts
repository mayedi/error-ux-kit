import { defineErrorCatalog } from "../../src/index.js"

export const errorCatalog = defineErrorCatalog({
  PAYMENT_FAILED: {
    userMessage: "Your payment could not be completed. Please try another card.",
    severity: "error",
    retryable: true,
    category: "payment",
    owner: "checkout",
    actionLabel: "Try again",
    supportMessage:
      "Ask the customer to check their card details or use another payment method.",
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

  ADDRESS_INVALID: {
    userMessage: "The address you entered could not be validated. Please check your details.",
    severity: "warning",
    retryable: false,
    category: "validation",
    owner: "checkout",
  },

  SUBSCRIPTION_ALREADY_ACTIVE: {
    userMessage: "You already have an active subscription.",
    severity: "info",
    retryable: false,
    category: "business-rule",
    owner: "billing",
  },

  RATE_LIMIT_EXCEEDED: {
    userMessage: "You've made too many requests. Please wait a moment and try again.",
    severity: "warning",
    retryable: true,
    category: "rate-limit",
    owner: "platform",
    actionLabel: "Try again later",
  },

  SESSION_EXPIRED: {
    userMessage: "Your session has expired. Please sign in again.",
    severity: "warning",
    retryable: false,
    category: "authentication",
    owner: "auth",
    actionLabel: "Sign in",
  },

  OLD_PAYMENT_METHOD: {
    userMessage: "This payment method is no longer supported.",
    severity: "warning",
    retryable: false,
    category: "payment",
    owner: "checkout",
    deprecated: true,
  },
})
