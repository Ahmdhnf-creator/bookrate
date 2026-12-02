import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const hero = readFileSync(new URL('../src/components/hero-section.tsx', import.meta.url), 'utf8')
const search = readFileSync(new URL('../src/components/search-bar.tsx', import.meta.url), 'utf8')

test('Hero design: deep-navy + warm library background + gradient overlay + multi-hue', () => {
  expect(hero).toContain('bg-home-deep-navy')
  expect(hero).toContain('Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png')
  expect(hero).not.toContain('baner%20hero.png')
  expect(hero).toContain('from-home-deep-navy')
  expect(hero).toContain('via-home-deep-sapphire')
  expect(hero).toContain('text-home-cream')
  expect(hero).toContain('max-w-7xl')
})

test('Hero design: headline + 5 genre chips + login reminder', () => {
  expect(hero).toContain('Thousands of books are waiting to be discovered.')
  const chips = ['Fantasy', 'Romance', 'Mystery', 'Adventure', 'Self Development']
  for (const c of chips) expect(hero).toContain(c)
  expect(hero).toContain('Log in')
})

test('SearchBar design: search icon + yellow accent button', () => {
  expect(search).toContain('search')
  expect(search).toContain('bg-home-yellow')
  expect(search).toContain('Cari judul, penulis, atau ISBN')
})
