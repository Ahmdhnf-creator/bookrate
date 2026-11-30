import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('Home: Most Popular + Last Evaluated replace Booming/Recommend', () => {
  expect(page).toContain('Most Popular')
  expect(page).toContain('Last Evaluated')
  expect(page).toContain('/books?sort=popular')
  expect(page).toContain('/books?sort=evaluated')
  expect(page).not.toContain('Booming')
  expect(page).not.toContain('Recommend</h2>')
  expect(page).not.toContain('subject:fiction')
  expect(page).not.toContain("'bestseller'")
})

test('Home: real DB ranking from active reviews, LEFT JOIN so catalog books appear', () => {
  expect(page).toContain('withPublicContext')
  expect(page).toContain('$queryRawUnsafe')
  expect(page).toContain('public.reviews')
  expect(page.toLowerCase()).toContain('deleted_at is null')
  expect(page.toLowerCase()).toContain('left join') // include books with 0 reviews
  expect(page).toMatch(/count\s*\(/i) // popular
  expect(page).toMatch(/max\s*\(/i) // evaluated
  expect(page).toContain('coalesce') // evaluated: unrated books fall back to added date
  expect(page.toLowerCase()).toContain('b.id asc') // deterministic tie-break
  expect(page.toLowerCase()).toContain('limit 12')
})

test('Home: two BookCarousel sections with DB BookCards', () => {
  expect(page).toContain('<BookCarousel')
  expect(page.match(/<BookCarousel/g)?.length).toBe(2)
  expect(page).toContain('BookCard')
  expect(page).toContain('href: `/books/${')
})

test('Home: no BookRate + imports', () => {
  expect(page).not.toContain('BookRate')
  expect(page).toContain('src/components/book-carousel')
  expect(page).toContain('src/lib/public-context')
})
