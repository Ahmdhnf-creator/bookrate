import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const nav = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')
const hero = readFileSync(new URL('../src/components/hero-section.tsx', import.meta.url), 'utf8')

test('Stacking: navbar above hero so dropdown popups are not covered', () => {
  expect(nav).toContain('z-50') // navbar stacking context higher than hero content
  expect(nav).not.toContain('sticky top-0 z-10')
  expect(nav).toContain('sticky top-0 z-50')
  // dropdown remains above siblings within navbar
  expect(nav).toMatch(/absolute right-0 z-\d+/)
})

test('Stacking: hero keeps its own overlay z-10 (unchanged)', () => {
  expect(hero).toContain('relative z-10')
  expect(hero).toContain('absolute inset-0') && expect(hero).toContain('bg-gradient-to-r')
})
