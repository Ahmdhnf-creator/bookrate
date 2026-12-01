import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/lib/book-search.ts', import.meta.url), 'utf8')
const id = readFileSync(new URL('../src/lib/book-id.ts', import.meta.url), 'utf8')
const fn = src.slice(src.indexOf('export async function searchBooks'))

test('hanya Open Library: no Google Books API/key/id/source', () => {
  expect(src).not.toContain('searchGoogle')
  expect(src).not.toContain('GOOGLE_BOOKS_API_KEY')
  expect(src).not.toContain('googleapis.com')
  expect(src).not.toContain("source: 'google'")
  expect(src).not.toContain('google_books_id')
  expect(src).not.toContain('pickIsbn')
  expect(src).toContain("source: 'openlibrary'")
})

test('searchBooks: langsung searchOpenLibrary, tanpa fallback', () => {
  expect(fn).toContain('searchOpenLibrary(q)')
  expect(fn).not.toContain('searchGoogle')
  expect(fn).not.toContain('try {')
  expect(fn).not.toContain('catch')
})

test('identifier: openlibrary_id/isbn, bukan Google', () => {
  expect(src).toContain('c.openlibrary_id')
  expect(id).toContain('c.openlibrary_id')
  expect(id).not.toContain('google_books_id')
})
