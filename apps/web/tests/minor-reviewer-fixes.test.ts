import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'

const bumi = readFileSync(new URL('../src/components/bumi-series.tsx', import.meta.url), 'utf8')
const navbar = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')

test('BumiSeries: hasil query difilter penulis Tere Liye (bukan judul di luar seri)', () => {
  expect(bumi).toContain('filter(')
  expect(bumi).toMatch(/Tere\s*Liye/iu)
  expect(bumi.toLowerCase()).toContain('authors')
})

test('Navbar: daftar teman diurutkan (created_at desc) & friendCount = jumlah profil nyata', () => {
  expect(navbar).toContain('orderBy')
  expect(navbar).toContain('created_at')
  expect(navbar).toContain('desc')
  // friendCount harus dari list (profil valid), bukan rows.length
  expect(navbar).toMatch(/friendCount:\s*list\.length/)
})

test('Aset: referensi screenshot tidak di public/ (masih di docs/design/utama)', () => {
  expect(existsSync(new URL('../public/tampilan utama.png', import.meta.url))).toBe(false)
  expect(
    existsSync(new URL('../../../docs/design/utama/tampilan utama.png', import.meta.url)),
  ).toBe(true)
})
