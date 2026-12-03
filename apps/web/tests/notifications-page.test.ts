import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../app/notifications/page.tsx', import.meta.url), 'utf8')

test('Notifications page: searchParams awaited + tab default notifikasi + ?tab=aktivitas', () => {
  expect(src).toContain('searchParams')
  expect(src).toMatch(/await\s+searchParams/)
  expect(src).toContain('tab')
  expect(src).toContain('aktivitas')
  expect(src).toContain('notifikasi')
})

test('Notifications page: raw SQL RLS + 50 rows + joined book_id (not review_id)', () => {
  expect(src).toContain('$queryRawUnsafe')
  expect(src).toContain('withUserContext')
  expect(src).toContain('getUserClaims')
  expect(src).toContain('public.notifications')
  expect(src).toContain('public.activities')
  expect(src.toLowerCase().replace(/\s+/g, ' ')).toContain(
    'left join public.reviews r on r.id = n.review_id',
  )
  expect(src).toContain('r.book_id')
  expect(src.toLowerCase()).toContain('limit 50')
  expect(src).toContain('/books/' + '$' + '{n.book_id}')
  expect(src).not.toContain('/books/' + '$' + '{n.review_id}')
})

test('Notifications page: real links + empty state + no BookRate', () => {
  expect(src).toContain('/users/')
  expect(src).toContain('Belum ada notifikasi')
  expect(src).toContain('Belum ada aktivitas')
  expect(src).not.toContain('BookRate')
})
