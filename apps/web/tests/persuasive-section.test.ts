import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(
  new URL('../src/components/persuasive-section.tsx', import.meta.url),
  'utf8',
)
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('PersuasiveSection: export default; editorial; no SaaS-generic; no new asset/no db', () => {
  expect(src).toContain('export default function PersuasiveSection')
  // tidak ada backend/db/data fetching
  expect(src).not.toContain('fetch(')
  expect(src).not.toContain('@bookrate/db')
  expect(src).not.toContain('withUserContext')
  // tidak ada aset baru / ilustrasi pengganti Bumi
  expect(src).not.toMatch(/<img\s+src=["'`]\//)
  expect(src).not.toContain('Bumi Series')
})

test('PersuasiveSection: copy dari HTML referensi (read more + 3 poin + CTA)', () => {
  const norm = src.replace(/\s+/g, ' ')
  expect(norm).toContain('Read more. Discover new perspectives.')
  expect(norm).toContain('Discover books through reader ratings')
  expect(norm).toContain('Find books that match your interests')
  expect(norm).toContain('Connect with people who share your reading passion')
  expect(norm).toContain('Start Exploring Books')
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
