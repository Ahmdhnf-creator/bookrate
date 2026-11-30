import { describe, expect, test } from 'bun:test'
import { clampRating } from '../src/lib/rating'

describe('clampRating (reviews_rating_range + half-star)', () => {
  test('clamp 0.5..5, round half', () => {
    expect(clampRating(3)).toBe(3)
    expect(clampRating(3.7)).toBe(3.5)
    expect(clampRating(3.8)).toBe(4)
    expect(clampRating(0)).toBe(0.5)
    expect(clampRating(99)).toBe(5)
    expect(clampRating(-1)).toBe(0.5)
  })
})
