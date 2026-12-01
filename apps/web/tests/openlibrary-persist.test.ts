import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const actions = readFileSync(new URL('../app/books/new/actions.ts', import.meta.url), 'utf8')
const open = readFileSync(new URL('../app/books/open.ts', import.meta.url), 'utf8')
const seed = readFileSync(new URL('../scripts/seed-books.ts', import.meta.url), 'utf8')
const card = readFileSync(new URL('../src/components/open-book-card.tsx', import.meta.url), 'utf8')
const schema = readFileSync(new URL('../../../packages/db/schema.prisma', import.meta.url), 'utf8')

test('createBookFromCandidate: insert Open Library only, no google_books_id', () => {
  expect(actions).toContain('INSERT INTO public.books')
  expect(actions).toContain(
    '(openlibrary_id, isbn10, isbn13, title, authors, description, publisher, published_date, cover_url, categories)',
  )
  expect(actions).toContain('ON CONFLICT DO NOTHING')
  expect(actions).not.toContain('google_books_id')
  expect(actions).not.toContain('candidate.google_books_id')
})

test('openBook: OR openlibrary/isbn only', () => {
  expect(open).toContain('candidate.openlibrary_id')
  expect(open).toContain('candidate.isbn13')
  expect(open).toContain('candidate.isbn10')
  expect(open).not.toContain('google_books_id')
  expect(open).not.toContain('Google')
})

test('seed: no google_books_id; schema DB unchanged', () => {
  expect(seed).not.toContain('google_books_id')
  expect(schema).toContain('google_books_id String?   @unique') // kolom DB tetap; tidak diubah
})

test('OpenBookCard comment: Open Library-live', () => {
  expect(card).not.toContain('Google')
})
