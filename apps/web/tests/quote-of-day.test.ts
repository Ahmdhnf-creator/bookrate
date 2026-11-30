import { describe, expect, test } from 'bun:test'
import { quoteOfTheDay } from '../src/lib/quote'

test('quoteOfTheDay deterministik per hari + null kalau kosong', () => {
  const qs = [{ content: 'a' }, { content: 'b' }, { content: 'c' }]
  expect(quoteOfTheDay(qs, new Date('2026-11-27'))).toEqual({ content: 'a' })
  expect(quoteOfTheDay(qs, new Date('2026-11-28'))).toEqual({ content: 'b' })
  expect(quoteOfTheDay([], new Date())).toBeNull()
})
