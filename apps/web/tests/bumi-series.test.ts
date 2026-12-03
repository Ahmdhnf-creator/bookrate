import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/bumi-series.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('BumiSeries: exports default BumiSeries', () => {
  expect(src).toMatch(/export default (async )?function BumiSeries/)
})

test('BumiSeries: title + identity', () => {
  expect(src).toContain('Bumi Series')
  expect(src).toContain('Tere Liye')
})

test('BumiSeries: bumi series.png background', () => {
  // space in filename encoded OR raw
  expect(src.includes('bumi series.png') || src.includes('bumi%20series.png')).toBe(true)
})

test('BumiSeries: carousel horizontal scroll snap + OpenBookCard', () => {
  expect(src).toContain('overflow-x-auto')
  expect(src).toContain('snap')
  expect(src).toContain('OpenBookCard')
})

test('BumiSeries: searchBooksServer data (recommended books from DB)', () => {
  expect(src).toContain('searchBooksServer')
  expect(src).toContain('Tere Liye') // query
})

test('BumiSeries: no BookRate brand', () => {
  expect(src).not.toContain('BookRate')
})

test('BumiSeries: legacy component no longer rendered on home (replaced by NovelSeries)', () => {
  expect(page).not.toContain('<BumiSeries')
  expect(page).toContain('<NovelSeries')
})
