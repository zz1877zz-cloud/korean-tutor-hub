/**
 * Prices stay here so they can change in one place.
 * `published` is false until 승현 confirms a proposal.
 * The public site must not show these amounts while unpublished.
 */
export const commerce = {
  paymentsOnSite: false,
  published: false,
  draftFeePercent: 8,
  proposedFeePercent: 10,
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
  return locale === "ko" ? "준비 중" : "In preparation"
}
