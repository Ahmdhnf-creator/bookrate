import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/hero-section.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('HeroSection: exports default HeroSection', () => {
  expect(src).toMatch(/export default (async )?function HeroSection/)
})

test('HeroSection: background warm library', () => {
  // space in filename encoded OR raw in CSS url
  expect(
    src.includes('Perpustakaan Hangat di Balik Jendela Arkuas.png') ||
      src.includes('Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png'),
  ).toBe(true)
  expect(src.includes('background-image') || src.includes('backgroundImage')).toBe(true)
  expect(src).toContain('cover') // background-size
})

test('HeroSection: headline kept', () => {
  expect(src).toContain('Thousands of books are waiting to be discovered.')
})

test('HeroSection: search bar (SearchBar component)', () => {
  expect(src).toContain('SearchBar')
})

test('HeroSection: no BookRate brand', () => {
  expect(src).not.toContain('BookRate')
})

test('HeroSection: page.tsx renders HeroSection', () => {
  expect(page).toContain('HeroSection')
  expect(page).toContain('src/components/hero-section')
})
