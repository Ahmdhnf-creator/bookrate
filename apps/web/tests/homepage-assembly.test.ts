import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('Homepage assembly: imports all sections', () => {
  expect(page).toContain('HeroSection')
  expect(page).toContain('src/components/hero-section')
  expect(page).toContain('BumiSeries')
  expect(page).toContain('src/components/bumi-series')
  expect(page).toContain('PersuasiveSection')
  expect(page).toContain('src/components/persuasive-section')
  expect(page).toContain('Footer')
  expect(page).toContain('src/components/footer')
})

test('Homepage assembly: order Hero→Most Popular→Last Evaluated→BumiSeries→Persuasive→Koleksi→Footer', () => {
  const hero = page.indexOf('<HeroSection')
  const popular = page.indexOf('title="Most Popular"')
  const evaluated = page.indexOf('title="Last Evaluated"')
  const bumi = page.indexOf('<BumiSeries')
  const pers = page.indexOf('<PersuasiveSection')
  const koleksi = page.indexOf('Koleksi Kamu')
  const footer = page.indexOf('<Footer')

  expect(hero).toBeGreaterThan(-1)
  expect(popular).toBeGreaterThan(-1)
  expect(evaluated).toBeGreaterThan(-1)
  expect(bumi).toBeGreaterThan(-1)
  expect(pers).toBeGreaterThan(-1)
  expect(koleksi).toBeGreaterThan(-1)
  expect(footer).toBeGreaterThan(-1)

  expect(hero).toBeLessThan(popular)
  expect(popular).toBeLessThan(evaluated)
  expect(evaluated).toBeLessThan(bumi)
  expect(bumi).toBeLessThan(pers)
  expect(pers).toBeLessThan(koleksi)
  expect(koleksi).toBeLessThan(footer)
})

test('Homepage assembly: no BookRate brand, no standalone ActivityFeed section', () => {
  expect(page).not.toContain('BookRate')
  expect(page).not.toContain('<ActivityFeed')
  expect(page).not.toContain('src/components/activity-feed')
})
