import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/hero-section.tsx', import.meta.url), 'utf8')
const globals = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const h1 = src.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? ''
const raw = new URL(
  '../../../docs/design/mentahan/Perpustakaan Hangat di Balik Jendela Arkuas.png',
  import.meta.url,
)
const copied = new URL('../public/Perpustakaan Hangat di Balik Jendela Arkuas.png', import.meta.url)

test('Hero background: exact warm library asset, not old baner hero', () => {
  expect(src).toContain('/Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png')
  expect(src).toContain(
    "backgroundImage: 'url(/Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png)'",
  )
  expect(src).not.toContain('/baner%20hero.png')
  expect(src).toContain('bg-cover bg-center')
  expect(existsSync(raw)).toBe(true)
  expect(existsSync(copied)).toBe(true)
  expect(existsSync(new URL('../public/baner hero.png', import.meta.url))).toBe(true)
})

test('Hero h1: white + larger, only h1 changed', () => {
  expect(h1).toContain('text-white')
  expect(h1).not.toContain('text-home-cream')
  expect(h1).toContain('text-5xl')
  expect(h1).not.toContain('text-4xl')
  expect(h1).toContain('md:text-7xl')
  expect(h1).not.toContain('md:text-6xl')
  expect(h1).toContain('md:leading-tight')
  expect(h1).not.toContain('md:leading-[64px]')
  expect(h1).not.toContain('md:text-5xl')
  expect(h1).toContain('font-home-display')
  expect(h1).toContain('font-bold')
  expect(h1).toContain('md:tracking-[-0.5px]')
})

test('Hero unchanged: overlay, subtitle, search, chips, login', () => {
  expect(src).toContain('from-home-deep-navy/85 via-home-deep-sapphire/75 to-home-deep-navy/70')
  expect(src).toContain('Cari, temukan, dan simpan buku dari Open Library.')
  expect(src).toContain('<SearchBar')
  expect(src).toContain('CHIPS')
  expect(src).toContain('Sign in to save bookshelves')
  expect(src).toContain('href="/login"')
})

test('hero h1 global base does not override Tailwind h1 utilities', () => {
  expect(globals).toContain('@layer base')
  expect(globals).toMatch(/@layer base\s*\{[\s\S]*h1\s*\{[\s\S]*font-size: 2.25rem/)
  expect(globals).not.toContain('\nh1 {')
})
