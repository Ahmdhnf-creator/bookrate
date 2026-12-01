import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const cat = readFileSync(new URL('../src/components/book-categories.tsx', import.meta.url), 'utf8')
const series = readFileSync(new URL('../src/components/novel-series.tsx', import.meta.url), 'utf8')
const pers = readFileSync(
  new URL('../src/components/persuasive-section.tsx', import.meta.url),
  'utf8',
)
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('Book Categories: 8 vivid cards with real links + All Categories', () => {
  for (const g of [
    'Fantasy',
    'Romance',
    'Mystery',
    'Science Fiction',
    'Adventure',
    'Self Development',
    'History',
    'Explore All',
  ]) {
    expect(cat).toContain(g)
  }
  expect(cat).toContain('/books?q=')
  expect(cat).toContain('/books/categories')
  expect(cat).toMatch(/grid-cols-2\s+gap-4\s+sm:grid-cols-3\s+lg:grid-cols-4/)
  expect(cat).toContain('material-symbols-outlined')
})

test('Novel Series: sapphire banner + 4 tabs via ?series= + searchBooksServer', () => {
  for (const s of ['Bumi', 'Harry Potter', 'Percy Jackson', 'Hunger Games'])
    expect(series).toContain(s)
  expect(series).toContain('bg-home-deep-sapphire')
  expect(series).toContain('searchParams')
  expect(series).toContain('await searchParams')
  expect(series).toContain('searchBooksServer')
  expect(series).toContain('?series=')
  expect(series).toContain('Curated Collections')
})

test('Community section: yellow-soft + 3 points + coral CTA', () => {
  expect(pers).toContain('bg-home-yellow-soft')
  expect(pers).toContain('Read more. Discover new perspectives.')
  expect(pers).toContain('Start Exploring Books')
  expect(pers).toContain('bg-home-coral')
  expect(pers).toContain('diversity_3')
})

test('Home assembly: new sections replace BumiSeries', () => {
  expect(page).toContain('<BookCategories')
  expect(page).toContain('<NovelSeries')
  expect(page).not.toContain('<BumiSeries')
})
