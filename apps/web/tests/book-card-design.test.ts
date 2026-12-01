import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const card = readFileSync(new URL('../src/components/book-card.tsx', import.meta.url), 'utf8')
const carousel = readFileSync(
  new URL('../src/components/book-carousel.tsx', import.meta.url),
  'utf8',
)
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('BookCard design: w-56 sm:w-60, border-t-4, cover aspect-2/3, rating + review count', () => {
  expect(card).toContain('w-56 sm:w-60')
  expect(card).toContain('border-t-4')
  expect(card).toContain('aspect-[2/3]')
  expect(card).toContain('rating')
  expect(card).toContain('reviewCount')
  expect(card).toContain('line-clamp-2')
  expect(card).toContain('material-symbols-outlined')
})

test('BookCarousel design: subtitle, arrows, See All with arrow_forward, no-scrollbar', () => {
  expect(carousel).toContain('subtitle')
  expect(carousel).toContain('no-scrollbar')
  expect(carousel).toContain('See All')
  expect(carousel).toContain('arrow_forward')
  expect(carousel).toContain('chevron_left')
  expect(carousel).toContain('chevron_right')
  expect(carousel).toContain('w-10 h-10 rounded-full')
})

test('Home query: avg rating + count review (real data, no fake rating)', () => {
  const norm = page.toLowerCase().replace(/\s+/g, ' ')
  expect(norm).toContain('avg(r.rating)')
  expect(norm).toContain('count(r.id)')
  expect(page).toContain('rating:')
  expect(page).toContain('reviewCount:')
  expect(page).not.toMatch(/rating:\s*4\.[0-9]/)
})
