// data/branchRatings.ts

// Google Business Profile figures, snapshot Dec 2026
export const googleRatings = {
  motorcity: { rating: '4.7', reviews: 297 },
  alquoz:    { rating: '4.7', reviews: 139 },
  mirdif:    { rating: '4.8', reviews: 178 },
  sharjah:   { rating: '4.9', reviews: 53 },
} as const

export type BranchRatingKey = keyof typeof googleRatings

// Small muted note shown once near each place the ratings appear.
export const ratingsAsOf = 'Google ratings as of Dec 2026'

// Same wording everywhere: "<rating> on Google (<count> reviews)"
export function googleRatingLine(key: BranchRatingKey): string {
  const r = googleRatings[key]
  return `${r.rating} on Google (${r.reviews} reviews)`
}
