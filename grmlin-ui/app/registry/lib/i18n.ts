const messages = {
  "common.close": "Close",
  "common.menu": "Menu",
  "common.openMenu": "Open menu",
  "common.loading": "Loading…",
  "loading.waiting": "Waiting on the internet…",
  "loading.offlineTitle": "You're offline",
  "loading.offlineBody": "This will load by itself when you're back online.",
  "loading.stuckTitle": "Still loading after {seconds}s",
  "loading.stuckBody": "This is taking longer than it should. Try again, or tell us about it.",
  "loading.tryAgain": "Try again",
  "loading.report": "Report a problem",
  "save.saving": "Saving…",
  "save.saved": "Saved",
  "save.failed": "Not saved",
  "save.warning": "Saved, with a problem",
  "save.tryAgain": "Try again",
  "save.dismiss": "Close",
} as const

export type MessageKey = keyof typeof messages

/**
 * Minimal message lookup; swap for a real i18n library when locales arrive.
 * `{name}` placeholders are filled from `vars`: t("loading.stuckTitle", { seconds: 14 }).
 */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const text: string = messages[key] ?? key
  return vars ? text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : text
}
