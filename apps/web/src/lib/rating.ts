/** reviews rating: 0.5..5.0, kelipatan 0.5 (constraint reviews_rating_range + reviews_rating_interval). */
export function clampRating(v: number): number {
  if (!Number.isFinite(v)) return 0.5
  const rounded = Math.round(v * 2) / 2
  return Math.min(5, Math.max(0.5, rounded))
}
