import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

const appFiles = [
  'app/books/page.tsx',
  'app/books/new/page.tsx',
  'app/books/new/book-search.tsx',
  'app/books/new/search.ts',
  'app/books/open.ts',
  'app/page.tsx',
  'src/components/hero-section.tsx',
  'src/components/novel-series.tsx',
  'src/components/bumi-series.tsx',
  'src/components/persuasive-section.tsx',
  'src/components/open-book-card.tsx',
  'app/books/new/actions.ts',
  'src/lib/book-search.ts',
]

const BANNED = [
  'GOOGLE_BOOKS_API_KEY',
  'googleapis.com/books',
  'Google Books',
  "source:'google'",
  "source: 'google'",
  'candidate.google_books_id',
  'c.google_books_id',
  'b.google_books_id',
  'dari Google Books',
  'Google Books archives',
]

test('no Google Books in app code/copy', () => {
  for (const f of appFiles) {
    const s = read(f)
    for (const bad of BANNED) expect(s, `${f} contains ${bad}`).not.toContain(bad)
  }
})

test('Open Library copy + keys', () => {
  expect(read('app/books/new/book-search.tsx')).toContain('Cari buku (Open Library)')
  expect(read('app/books/new/page.tsx')).toContain('Cari buku via Open Library')
  expect(read('app/books/page.tsx')).toContain('Readora &amp; Open Library')
  expect(read('app/books/page.tsx')).toContain('Tambah buku dari Open Library')
  expect(read('src/components/hero-section.tsx')).toContain('Open Library')
  expect(read('src/components/persuasive-section.tsx')).not.toContain('Google Books archives')
})

test('book key order: openlibrary_id ?? isbn13 ?? isbn10 ?? title', () => {
  const s =
    read('app/books/new/book-search.tsx') +
    read('src/components/novel-series.tsx') +
    read('src/components/bumi-series.tsx')
  expect(s).toContain('openlibrary_id ??')
  expect(s).not.toContain('google_books_id ??')
})

test('Google Fonts untouched; Google Books cover hosts kept', () => {
  expect(read('app/layout.tsx')).toContain('https://fonts.googleapis.com')
  const cfg = read('next.config.mjs')
  expect(cfg).toContain('books.google.com')
})
