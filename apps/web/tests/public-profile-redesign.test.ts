import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../app/users/[username]/page.tsx', import.meta.url), 'utf8')

test('Public profile: shared components + 3 tabs + section-only', () => {
  expect(src).toContain('ProfileHeader')
  expect(src).toContain('ProfileTabs')
  expect(src).toContain('ProfileFooter')
  expect(src).toContain('await searchParams')
  expect(src).toContain('count={3}')
  expect(src).not.toContain('favorit')
  expect(src).not.toContain('komentar')
})

test('Public profile: PUBLIC filter + followForm + isMe edit', () => {
  expect(src).toContain("visibility: 'PUBLIC'")
  expect(src).toContain('followForm')
  expect(src).toContain('iFollow')
  expect(src).toContain('Unfollow')
  expect(src).toContain('/account/edit')
})

test('Public profile: real stat links + no old gray layout', () => {
  expect(src).toContain('/followers')
  expect(src).toContain('/following')
  expect(src).not.toContain('max-w-[935px]')
  expect(src).not.toContain('Preview Empty')
})
