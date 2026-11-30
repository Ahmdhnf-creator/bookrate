import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const carousel = readFileSync(
  new URL('../src/components/book-carousel.tsx', import.meta.url),
  'utf8',
)
const ctx = readFileSync(new URL('../src/lib/public-context.ts', import.meta.url), 'utf8')

test('BookCarousel: client component, arrows scrollBy, no fake links', () => {
  expect(carousel).toContain("'use client'")
  expect(carousel).toContain('useRef')
  expect(carousel).toContain('scrollBy')
  expect(carousel).toContain('type="button"')
  expect(carousel).toContain('aria-label')
  expect(carousel).toContain('overflow-x-auto')
  expect(carousel).toContain('rounded-2xl')
  expect(carousel).toContain('bg-white')
  expect(carousel).not.toContain('href="#"')
})

test('BookCarousel: props title/href/children + See All link', () => {
  expect(carousel).toMatch(/title:\s*string/)
  expect(carousel).toMatch(/href\?:\s*string/)
  expect(carousel).toContain('children')
  expect(carousel).toContain('Lihat semua')
})

test('public-context: fixed zero UUID under RLS (no owner bypass)', () => {
  expect(ctx).toContain('withUserContext')
  expect(ctx).toContain('00000000-0000-0000-0000-000000000000')
  expect(ctx).toContain("role: 'anon'")
})
