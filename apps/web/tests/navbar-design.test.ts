import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')

test('Header design: sticky h-16 max-w-7xl + image logo + Readora font-headline', () => {
  expect(src).toContain('sticky top-0')
  expect(src).toContain('h-16')
  expect(src).toContain('max-w-7xl')
  expect(src).toContain('src="/logo-black.png"')
  expect(src).not.toContain('menu_book')
  expect(src).toContain('font-home-display')
  expect(src).toContain('Readora')
})

test('Header design: bell badge + Friends dropdown + profile pill + logout + mobile drawer', () => {
  expect(src).toContain('notifications')
  expect(src).toContain('unread > 0')
  expect(src).toContain('<NotificationCenter')
  expect(src).toContain('group')
  expect(src).toContain('My Friends')
  expect(src).toContain('Discover Readers')
  expect(src).toContain('Reading Activity')
  expect(src).toContain('logout')
  expect(src).toContain('mobile-drawer')
  expect(src).toContain('md:hidden')
})

test('Header design: 3 nav links + z-50 stacking', () => {
  expect(src).toContain('Most Popular')
  expect(src).toContain('Last Evaluated')
  expect(src).toContain('Recommended')
  expect(src).toContain('z-50')
})
