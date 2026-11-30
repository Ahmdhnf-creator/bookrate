import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(
  new URL('../src/components/persuasive-section.tsx', import.meta.url),
  'utf8',
)
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('PersuasiveSection: export default; editorial; no SaaS-generic; no new asset/no db', () => {
  expect(src).toContain('export default function PersuasiveSection')
  expect(src).toContain('aria-labelledby')
  // tidak ada backend/db/data fetching
  expect(src).not.toContain('fetch(')
  expect(src).not.toContain('@bookrate/db')
  expect(src).not.toContain('withUserContext')
  // tidak ada aset baru / ilustrasi pengganti Bumi
  expect(src).not.toMatch(/<img\s+src=["'`]\//)
  expect(src).not.toContain('Bumi Series')
})

test('PersuasiveSection: copy verbatim (problem->solution social reading; NOT generic SaaS)', () => {
  const norm = src.replace(/\s+/g, ' ') // formatter line-wrap tak mematahkan copy
  expect(norm).toContain('Baca lebih banyak. Temukan perspektif baru.')
  expect(norm).toContain(
    'Setiap buku memiliki cerita, dan setiap pembaca memiliki perspektif. Temukan bacaan berikutnya melalui rating, ulasan, dan rekomendasi dari sesama pecinta buku.',
  )
  expect(norm).toContain('Mulai Jelajahi Buku')
})

test('PersuasiveSection: CTA ke route nyata /books; social-reading framing; responsive', () => {
  expect(src).toContain('href="/books"')
  // framing social reading (bukan template SaaS)
  expect(src).toMatch(/rating|ulasan|rekomendasi|teman membaca|sesama pecinta buku/i)
  // responsive kelas Tailwind
  expect(src).toMatch(/sm:|md:|lg:/)
  // tidak ada fake link
  expect(src).not.toContain('href="#"')
})

test('PersuasiveSection: render di app/page.tsx, setelah konten & sebelum Footer', () => {
  expect(page).toContain('<PersuasiveSection')
  const fIdx = page.indexOf('<PersuasiveSection')
  const footerIdx = page.indexOf('<Footer')
  expect(fIdx).toBeGreaterThan(-1)
  expect(footerIdx).toBeGreaterThan(-1)
  expect(fIdx).toBeLessThan(footerIdx) // F sebelum G
})
