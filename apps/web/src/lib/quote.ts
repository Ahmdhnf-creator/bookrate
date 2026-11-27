/** Quote of the day: deterministik per tanggal UTC (rotasi harian), null kalau tak ada. */
export function quoteOfTheDay<T>(quotes: T[], date = new Date()): T | null {
  if (quotes.length === 0) return null
  const dayNumber = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000,
  )
  return quotes[((dayNumber % quotes.length) + quotes.length) % quotes.length] ?? null
}
