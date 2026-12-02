import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'

const nav = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')
const footer = readFileSync(new URL('../src/components/footer.tsx', import.meta.url), 'utf8')
const profileFooter = readFileSync(
  new URL('../src/components/profile-footer.tsx', import.meta.url),
  'utf8',
)
const rawBlack = new URL('../../../docs/design/mentahan/logo hitam.png', import.meta.url)
const rawWhite = new URL('../../../docs/design/mentahan/logo putih.png', import.meta.url)
const pubBlack = new URL('../public/logo-black.png', import.meta.url)
const pubWhite = new URL('../public/logo-white.png', import.meta.url)
const pubAlias = new URL('../public/logo.png', import.meta.url)

test('revised raw tracked + public byte-identical', () => {
  expect(existsSync(rawBlack)).toBe(true)
  expect(existsSync(rawWhite)).toBe(true)
  expect(existsSync(pubBlack)).toBe(true)
  expect(existsSync(pubWhite)).toBe(true)
  expect(Buffer.compare(readFileSync(rawBlack), readFileSync(pubBlack))).toBe(0)
  expect(Buffer.compare(readFileSync(rawWhite), readFileSync(pubWhite))).toBe(0)
  expect(Buffer.compare(readFileSync(pubBlack), readFileSync(pubAlias))).toBe(0)
  expect(existsSync(new URL('../../../docs/design/mentahan/logo.png', import.meta.url))).toBe(false)
})

test('light backgrounds black; dark backgrounds white', () => {
  expect(nav).toContain('bg-home-cream')
  expect(nav).toContain('src="/logo-black.png"')
  expect(nav).toContain("src={avatarUrl ?? '/logo-black.png'}")
  expect(nav).toContain('bg-white')
  expect(footer).toContain('bg-home-deep-navy')
  expect(footer).toContain('src="/logo-white.png"')
  expect(footer).toContain('text-home-cream')
  expect(footer).not.toContain('src="/logo-black.png"')
})

test('all old logo removed; `/logo.png` alias not used in new code', () => {
  for (const s of [nav, footer]) {
    expect(s).not.toContain('menu_book')
    expect(s).not.toContain('/logo.png')
    expect(s).not.toContain('/logo.png')
    expect(s).not.toContain('logo.png') // `logo-black.png`/`logo-white.png` don't contain bare logo.png
    expect(s).not.toContain('bg-gradient-to-br')
  }
  expect(profileFooter).not.toContain('logo')
})

test('a11y + `Readora` + layout retained', () => {
  expect(nav).toContain('alt=""')
  expect(footer).toContain('alt=""')
  expect(nav).toContain('aria-hidden="true"')
  expect(footer).toContain('aria-hidden="true"')
  expect(nav).toContain('h-6 w-auto max-w-[6rem] object-contain')
  expect(nav).not.toContain('h-7 w-auto max-w-[7rem] object-contain')
  expect(nav).not.toContain('h-9 w-auto max-w-[10rem] object-contain')
  expect(nav).toContain('className="h-6 w-6 rounded-full object-cover ring-2 ring-home-orange"')
  expect(footer).toContain('h-5 w-auto max-w-[5rem] object-contain')
  expect(footer).not.toContain('h-6 w-auto max-w-[6rem] object-contain')
  expect(footer).not.toContain('h-8 w-auto max-w-[9rem] object-contain')
  expect(nav).toContain('Readora')
  expect(nav).toContain('font-home-display text-lg font-semibold tracking-tight')
  expect(nav).not.toContain('font-home-display text-xl font-semibold tracking-tight')
  expect(nav).toContain('gap-2 rounded')
  expect(nav).not.toContain('gap-2.5 rounded')
  expect(footer).toContain('Readora')
  expect(footer).toContain('font-home-display text-base font-semibold')
  expect(footer).not.toContain('font-home-display text-lg font-semibold')
  expect(footer).toContain('flex items-center gap-2')
  expect(nav).toContain('href="/"')
})
