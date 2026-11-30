/**
 * Confirmed 2026-11-30 by 승현: proposal B and a 10% fee.
 * The site still does not take payment.
 */
export const commerce = {
  paymentsOnSite: false,
  published: true,
  feePercent: 10,
  experiencePack: {
    id: "pack-4x30",
    lessons: 4,
    minutes: 30,
    priceKrw: 88000,
  },
  recommendedSlot: {
    days: 7,
    priceKrw: 22000,
  },
} as const

export function offerStatusLabel(locale: string) {
  if (!commerce.published) return locale === "ko" ? "준비 중" : "In preparation"
  return locale === "ko" ? "공개" : "Published"
}
