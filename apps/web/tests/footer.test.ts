import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/footer.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

// route yang benar-benar ada di apps/web/app (lihat recon; tak ada policy/route baru)
const REAL_ROUTES = new Set([
  '/',
  '/account',
  '/account/edit',
  '/books',
  '/books/new',
  '/books/lists',
  '/books?sort=popular',
  '/books?sort=evaluated',
  '/books?sort=popular&', // noop guard
  '/friends',
  '/login',
  '/register',
  '/users',
])

test('Footer: 4 kolom (Brand/Explore/Community/Support) + bottom copyright tahun dinamis', () => {
  expect(src).toContain('BookRate')
  expect(src).toContain('Explore')
  expect(src).toContain('Community')
  expect(src).toContain('Support')
  expect(src).toContain('Most Popular')
  expect(src).toContain('Recommended Books')
  expect(src).toContain('Recently Evaluated')
  expect(src).toContain('Discover Readers')
  expect(src).toContain('Reading Community')
  expect(src).toContain('new Date().getFullYear()')
})

test('Footer: hanya link ke route NYATA; tidak ada fake/social/unavailable', () => {
  const hrefs = [...src.matchAll(/href=["'`]([^"'`]+)["'`]/g)].map((m) => m[1])
  expect(hrefs.length).toBeGreaterThan(0)
  for (const h of hrefs) {
    expect(REAL_ROUTES.has(h)).toBe(true)
  }
  // tak ada link ke halaman yang belum ada / placeholder
  expect(src).not.toContain('href="#"')
  expect(src).not.toContain('/about')
  expect(src).not.toContain('/help')
  expect(src).not.toContain('/contact')
  expect(src).not.toContain('/privacy')
  expect(src).not.toContain('/terms')
  expect(src).not.toContain('About Us')
  expect(src).not.toContain('Help Center')
  expect(src).not.toContain('Privacy Policy')
  expect(src).not.toContain('Terms of Service')
  // social tak dibuat tanpa URL nyata
  expect(src).not.toMatch(/instagram|twitter|facebook|x\.com/i)
})

test('Footer: route map MostPopular/RecentlyEvaluated → /books?sort=...; Community → /users,/friends', () => {
  expect(src).toContain('/books?sort=popular')
  expect(src).toContain('/books?sort=evaluated')
  expect(src).toContain('/users')
  expect(src).toContain('/friends')
})

test('Footer: render di app/page.tsx penutup homepage; no new asset/broken img', () => {
  expect(page).toContain('<Footer')
  // tidak ada <img> ke aset yang tak ada di repo
  expect(src).not.toMatch(/<img\s+src=["'`]\//)
})
