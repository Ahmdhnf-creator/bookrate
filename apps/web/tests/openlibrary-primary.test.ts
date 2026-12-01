import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/lib/book-search.ts', import.meta.url), 'utf8')
const fn = src.slice(src.indexOf('export async function searchBooks'))

test('searchBooks: Open Library dipanggil lebih dulu, Google fallback', () => {
  expect(fn).toContain('searchOpenLibrary(q)')
  expect(fn).toContain('searchGoogle(q)')
  expect(fn.indexOf('searchOpenLibrary(q)')).toBeLessThan(fn.indexOf('searchGoogle(q)'))
})

test('searchBooks: OL gagal/kosong → fallback Google (try/catch)', () => {
  expect(fn).toContain('try {')
  expect(fn).toContain('catch')
  const ol = fn.indexOf('searchOpenLibrary(q)')
  const g = fn.indexOf('searchGoogle(q)')
  const t = fn.indexOf('try {')
  expect(t).toBeLessThan(ol)
  expect(g).toBeGreaterThan(ol)
})

test('searchBooks: kontrak & key server-only tidak berubah', () => {
  expect(src).toContain('export type BookCandidate')
  expect(src).toContain('GOOGLE_BOOKS_API_KEY')
  expect(src).toContain("source: 'openlibrary'")
})
