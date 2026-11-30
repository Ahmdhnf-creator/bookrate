import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('Home: no Koleksi Kamu section and no collection query', () => {
  expect(page).not.toContain('Koleksi Kamu')
  expect(page).not.toContain('library_entries')
  expect(page).not.toContain('const collection')
})

test('Home: BookCard still used for Most Popular / Last Evaluated', () => {
  expect(page).toContain('<BookCard')
  expect(page).toContain('mostPopular')
  expect(page).toContain('lastEvaluated')
})
