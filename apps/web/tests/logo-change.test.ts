import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'

const nav = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')
const raw = new URL('../../../docs/design/mentahan/logo.png', import.meta.url)
const pub = new URL('../public/logo.png', import.meta.url)

test('new logo raw + public exact + `/logo.png` brand', () => {
  expect(existsSync(raw)).toBe(true)
  expect(existsSync(pub)).toBe(true)
  expect(Buffer.compare(readFileSync(raw), readFileSync(pub))).toBe(0)
  expect(nav).toContain('src="/logo.png"')
  expect(nav).toContain('alt=""')
  expect(nav).toContain('aria-hidden="true"')
  expect(nav).toContain('h-9 w-auto max-w-[10rem] object-contain')
})

test('`menu_book` brand replaced; Readora + `/` retained', () => {
  expect(nav).not.toContain('menu_book')
  expect(nav).toContain('Readora')
  expect(nav).toContain('href="/"')
})

test('default avatar `/logo.png` retained', () => {
  expect(nav).toContain("src={avatarUrl ?? '/logo.png'}")
})
