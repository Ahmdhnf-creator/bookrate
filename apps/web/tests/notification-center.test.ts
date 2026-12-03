import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const icons = readFileSync(new URL('../src/components/icons.tsx', import.meta.url), 'utf8')
const nc = readFileSync(
  new URL('../src/components/notification-center.tsx', import.meta.url),
  'utf8',
)

test('IconNotifikasi: bell SVG with aria-label, no dependency', () => {
  expect(icons).toContain('export function IconNotifikasi')
  expect(icons).toContain('aria-label')
  expect(icons).toContain('Notifikasi')
  expect(icons).toContain('<svg')
  expect(icons).toContain('<path')
})

test('NotificationCenter: server component, raw SQL for notifications + activities', () => {
  expect(nc).toMatch(/export default (async )?function NotificationCenter/)
  expect(nc).toContain('getUserClaims')
  expect(nc).toContain('withUserContext')
  expect((nc.match(/\$queryRawUnsafe/g) ?? []).length).toBeGreaterThanOrEqual(2)
  expect(nc).toContain('public.notifications')
  expect(nc).toContain('public.activities')
  expect(nc).toContain('public.follows')
  expect(nc.toLowerCase().replace(/\s+/g, ' ')).toContain('order by n.created_at desc')
  expect(nc.toLowerCase()).toContain('limit 5')
})

test('NotificationCenter: real links + empty states + no BookRate', () => {
  expect(nc).toContain('/books/')
  expect(nc).toContain('/users/')
  expect(nc).toContain('Belum ada notifikasi')
  expect(nc).toContain('Belum ada aktivitas')
  expect(nc).not.toContain('BookRate')
})

const navbar = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')

test('Navbar: bell icon + NotificationCenter dropdown in right group; Profil badge removed', () => {
  expect(navbar).toContain('IconNotifikasi')
  expect(navbar).toContain('<NotificationCenter')
  expect(navbar).toContain('<details')
  // badge unread pindah ke bell, Profil plain
  expect(navbar).toContain('unread > 0')
  expect(navbar).not.toContain('Profil{unread')
  // query unread tetap ada di navbar
  expect(navbar.toLowerCase()).toContain('read = false')
})

test('NotificationCenter: "lihat" uses joined book_id, NOT review_id (valid /books route)', () => {
  const norm = nc.toLowerCase().replace(/\s+/g, ' ')
  expect(norm).toContain('left join public.reviews r on r.id = n.review_id')
  expect(norm).toContain('r.book_id')
  expect(nc).toContain('/books/' + '$' + '{n.book_id}')
  expect(nc).not.toContain('/books/' + '$' + '{n.review_id}')
})

test('NotificationCenter: preview 5+5 + Lihat semua link to /notifications', () => {
  const norm = nc.toLowerCase().replace(/\s+/g, ' ')
  expect((nc.match(/limit 5/gi) ?? []).length).toBeGreaterThanOrEqual(2)
  expect(norm).not.toContain('limit 10')
  expect(nc).toContain('href="/notifications"')
  expect(nc).toContain('Lihat semua')
  expect(nc).toContain('/books/' + '$' + '{n.book_id}')
})

test('NotificationCenter popover: multi-color design header + View All', () => {
  expect(nc).toContain('Notifications')
  expect(nc).toContain('View All')
  expect(nc).toContain('bg-white')
  expect(nc).toContain('border-home-outline')
})
