import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const card = readFileSync(new URL('../src/components/book-card.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/books/page.tsx', import.meta.url), 'utf8')
const filters = readFileSync(
  new URL('../src/components/catalog-filters.tsx', import.meta.url),
  'utf8',
)

test('M1: BookCard merender badge kategori', () => {
  expect(card).toContain('categories?: string[]')
  expect(card).toContain('categories?.[0]')
  expect(card).toContain('Buku')
})

test('M2: accent warna dikirim lewat prop BookCard (bukan wrapper inert)', () => {
  expect(page).toContain('accent: ACCENTS[i % ACCENTS.length]')
  expect(page).not.toContain(
    '<div key={c.id ?? `${c.title}-${i}`} className={ACCENTS[i % ACCENTS.length]}>',
  )
  expect(card).toContain('book.accent')
})

test('L1: token filter pill ada di theme', () => {
  expect(filters).not.toContain('bg-home-surface-container-low')
  expect(filters).toContain('bg-home-blue-soft')
})
