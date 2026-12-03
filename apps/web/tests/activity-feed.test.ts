import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/activity-feed.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('ActivityFeed: server component via raw SQL + withUserContext (no tx.activities)', () => {
  expect(src).toMatch(/export default (async )?function ActivityFeed/)
  expect(src).toContain('$queryRawUnsafe')
  expect(src).toContain('withUserContext')
  expect(src).toContain('getUserClaims')
  expect(src).not.toContain('tx.activities')
  expect(src).toContain('public.activities')
})

test('ActivityFeed: only self + following (no global feed)', () => {
  expect(src).toContain('follows')
  expect(src.toLowerCase()).toContain('following_id')
  expect(src.toLowerCase()).toContain('actor_id')
})

test('ActivityFeed: order desc limit 10 + real links + empty state', () => {
  expect(src).toMatch(/order\s+by\s+.*created_at\s+desc/i)
  expect(src).toMatch(/limit\s+10/i)
  expect(src).toContain('/books/')
  expect(src).toContain('/users/')
  expect(src).toContain('Belum ada aktivitas')
})

test('ActivityFeed: component source remains (moved into NotificationCenter, no longer on home)', () => {
  expect(src).not.toContain('BookRate')
  expect(page).not.toContain('<ActivityFeed')
  expect(page).not.toContain('src/components/activity-feed')
})

const navbar = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')

test('Navbar: badge unread notification count on bell (raw SQL, failsafe)', () => {
  expect(navbar).toContain('public.notifications')
  expect(navbar).toContain('$queryRawUnsafe')
  expect(navbar.toLowerCase()).toContain('read = false')
  expect(navbar).toContain('unread')
  expect(navbar).toContain('unread > 0')
  expect(navbar).toContain('.catch(') // failsafe 0
})
