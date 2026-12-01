import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const card = readFileSync(new URL('../src/components/book-card.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')
const navbar = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')

test('H1: BookCard fluid (w-full); width ditentukan caller (home/novel series)', () => {
  expect(card).toContain('w-full')
  expect(card).not.toContain('w-56 sm:w-60')
  expect(page).toContain('w-56 shrink-0 snap-center sm:w-60')
})

test('M1: semua token home-* yang dipakai didefinisikan', () => {
  const norm = css.replace(/\s+/g, ' ')
  for (const t of [
    'on-secondary',
    'on-pink-soft',
    'on-turquoise-soft',
    'on-orange-soft',
    'on-mint-soft',
    'on-purple-soft',
    'on-green-soft',
    'on-yellow-soft',
    'surface-container',
    'on-blue-soft',
    'on-lavender-soft',
    'on-red-soft',
  ]) {
    expect(norm).toMatch(new RegExp(`--color-home-${t}:\\s*#`))
  }
})

test('M2: rating NULL untuk buku tanpa ulasan (bukan 0.0)', () => {
  const norm = page.toLowerCase()
  expect(norm).toContain('round(avg(r.rating)::numeric, 1)::float8 as rating')
  expect(norm).not.toContain('coalesce(round(avg(r.rating)::numeric, 1), 0)::float8 as rating')
})

test('M3: DM Sans dipakai sebagai font body; tidak ada text-title-lg no-op', () => {
  expect(css).toContain('font-family: var(--font-home-body)')
  expect(navbar).not.toContain('text-title-lg')
})
