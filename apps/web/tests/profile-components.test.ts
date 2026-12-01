import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const R = (p: string) => readFileSync(new URL(`../src/components/${p}`, import.meta.url), 'utf8')

test('ProfileHeader: band gradasi + ribbon + kartu identitas + 3 stat', () => {
  const s = R('profile-header.tsx')
  expect(s).toContain('from-home-yellow-soft')
  expect(s).toContain('via-home-pink-soft')
  expect(s).toContain('to-home-turquoise-soft')
  expect(s).toMatch(/from-home-coral\s+via-home-yellow\s+to-home-turquoise/)
  expect(s).toContain('border-t-home-blue')
  expect(s).toContain('border-t-home-pink')
  expect(s).toContain('border-t-home-orange')
  expect(s).toContain('auto_awesome')
  expect(s).toContain('person')
})

test('ProfileTabs: 5 opsi ikon-only + ?section= + sticky top-16 z-30', () => {
  const s = R('profile-tabs.tsx')
  for (const k of ['dibaca', 'booklist', 'ulasan', 'favorit', 'komentar']) expect(s).toContain(k)
  for (const i of ['menu_book', 'bookmark_add', 'rate_review', 'favorite', 'chat_bubble'])
    expect(s).toContain(i)
  expect(s).toContain('section=')
  expect(s).toContain('sticky top-16 z-30')
  expect(s).toContain('aria-label')
  expect(s).not.toContain('Preview Empty')
})

test('ProfileSection + ProfileEmpty + ProfileFooter', () => {
  const sec = R('profile-section.tsx')
  const empty = R('profile-empty.tsx')
  const foot = R('profile-footer.tsx')
  expect(sec).toMatch(/countLabel: string/)
  expect(sec).toContain('rounded-full')
  expect(empty).toContain('cta: string')
  expect(empty).toContain('material-symbols-outlined')
  expect(foot).toContain('/help')
  expect(foot).toContain('/privacy')
  expect(foot).toContain('/terms')
  expect(foot).toContain('new Date().getFullYear()')
})
