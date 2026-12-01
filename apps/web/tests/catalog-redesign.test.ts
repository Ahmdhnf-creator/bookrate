import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const header = readFileSync(
  new URL('../src/components/catalog-header.tsx', import.meta.url),
  'utf8',
)
const filters = readFileSync(
  new URL('../src/components/catalog-filters.tsx', import.meta.url),
  'utf8',
)
const search = readFileSync(new URL('../src/components/search-bar.tsx', import.meta.url), 'utf8')

test('CatalogHeader: gradasi coral/yellow/pink + Add Book ke /books/new', () => {
  expect(header).toContain('from-home-coral-soft')
  expect(header).toContain('via-home-yellow-soft')
  expect(header).toContain('to-home-pink-soft')
  expect(header).toContain('font-home-display')
  expect(header).toContain('href="/books/new"')
  expect(header).toContain('add')
})

test('CatalogFilters: 3 pills dengan ?sort= aktif, tanpa tombol demo', () => {
  expect(filters).toContain('/books?sort=popular')
  expect(filters).toContain('/books?sort=evaluated')
  expect(filters).toContain('/books/lists')
  for (const l of ['Most Popular', 'Last Evaluated', 'Book Lists']) expect(filters).toContain(l)
  expect(filters).not.toContain('data-view-state')
  expect(filters).not.toContain('Loading')
  expect(filters).not.toContain('aria-selected')
})

test('SearchBar: token home-* + search icon', () => {
  expect(search).toContain('search')
  expect(search).toContain('bg-home-blue')
  expect(search).toContain('Cari judul, penulis, atau ISBN')
})
