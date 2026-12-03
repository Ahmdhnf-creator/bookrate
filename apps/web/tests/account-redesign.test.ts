import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../app/account/page.tsx', import.meta.url), 'utf8')

test('/account: shared components + 5 tabs + section-only default dibaca', () => {
  expect(src).toContain('ProfileHeader')
  expect(src).toContain('ProfileTabs')
  expect(src).toContain('ProfileSection')
  expect(src).toContain('ProfileEmpty')
  expect(src).toContain('ProfileFooter')
  expect(src).toContain('await searchParams')
  expect(src).toContain("'dibaca'")
  for (const s of ['booklist', 'ulasan', 'favorit', 'komentar']) expect(src).toContain(s)
})

test('/account: real stats links + Edit Profile', () => {
  expect(src).toContain('/account/followers')
  expect(src).toContain('/account/following')
  expect(src).toContain('/account/edit')
  expect(src).toContain('statsHref')
})

test('/account: comments joined to book title + real href', () => {
  const norm = src.toLowerCase().replace(/\s+/g, ' ')
  expect(norm).toContain('join public.reviews')
  expect(norm).toContain('join public.books')
  expect(src).toContain('bookTitle')
  expect(src).toContain('/books/')
})

test('/account: no old gray profile layout / no demo Preview Empty', () => {
  expect(src).not.toContain('Preview Empty')
  expect(src).not.toContain('max-w-[935px]')
})
