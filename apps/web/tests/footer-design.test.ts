import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const footer = readFileSync(new URL('../src/components/footer.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('Footer design: deep-navy 12-col + gradient brand + 4 groups + tagline', () => {
  expect(footer).toContain('bg-home-deep-navy')
  expect(footer).toMatch(/grid-cols-1\s+gap-10[^']*md:grid-cols-12/)
  expect(footer).toContain('/logo-white.png')
  expect(footer).not.toContain('menu_book')
  expect(footer).toContain('Readora')
  expect(footer).toContain('Explore')
  expect(footer).toContain('Community')
  expect(footer).toContain('Support')
  expect(footer).toContain('A joyful, full-color home for readers.')
  expect(footer).toContain('new Date().getFullYear()')
})

test('Footer: only real routes + dynamic year', () => {
  for (const href of [
    '/books?sort=popular',
    '/books',
    '/books?sort=evaluated',
    '/books/lists',
    '/users',
    '/friends',
    '/help',
    '/contact',
    '/privacy',
    '/terms',
  ]) {
    expect(footer).toContain(href)
  }
  expect(footer).not.toContain('href="#"')
})

test('Homepage order: Hero→Popular→Evaluated→Categories→Series→Community→Footer', () => {
  const norm = page
  const idx = (s: string) => norm.indexOf(s)
  expect(idx('<HeroSection')).toBeLessThan(idx('<BookCarousel'))
  expect(idx('<BookCategories')).toBeLessThan(idx('<NovelSeries'))
  expect(idx('<NovelSeries')).toBeLessThan(idx('<PersuasiveSection'))
  expect(idx('<PersuasiveSection')).toBeLessThan(idx('<Footer'))
})
