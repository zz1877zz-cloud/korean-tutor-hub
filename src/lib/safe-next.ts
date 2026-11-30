const LOCALES = ["ko", "en"] as const

export function safeInternalPath(next: string | null | undefined, fallback: string) {
  if (!next) return fallback
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback
  }
  if (next.includes("\\") || next.includes("://") || next.includes("@")) {
    return fallback
  }
  const path = next.split("?")[0] ?? ""
  const locale = path.split("/")[1]
  if (!LOCALES.includes(locale as (typeof LOCALES)[number])) return fallback
  return next
}
