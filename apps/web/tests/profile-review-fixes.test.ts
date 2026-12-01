import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const account = readFileSync(new URL('../app/account/page.tsx', import.meta.url), 'utf8')
const tabs = readFileSync(new URL('../src/components/profile-tabs.tsx', import.meta.url), 'utf8')
const section = readFileSync(
  new URL('../src/components/profile-section.tsx', import.meta.url),
  'utf8',
)
const empty = readFileSync(new URL('../src/components/profile-empty.tsx', import.meta.url), 'utf8')

test('HIGH: SQL alias bookTitle sama dengan kunci yang dibaca JSX', () => {
  expect(account).toContain('as "bookTitle"')
  expect(account).toContain('c.bookTitle')
  expect(account).not.toContain('as book_title')
  expect(account).not.toContain('c.book_title')
})

test('MEDIUM: class Tailwind profil ditulis lengkap (bukan fragmen dinamis)', () => {
  for (const c of [
    'bg-home-coral-soft',
    'bg-home-pink-soft',
    'bg-home-blue-soft',
    'bg-home-yellow-soft',
    'bg-home-turquoise-soft',
    'group-hover:bg-home-blue-soft',
    'group-hover:bg-home-coral-soft',
    'group-hover:bg-home-yellow-soft',
    'group-hover:bg-home-pink-soft',
    'group-hover:bg-home-turquoise-soft',
  ]) {
    const all = tabs + section + empty
    expect(all).toContain(c)
  }
  // tidak ada className dengan interpolasi fragmen warna
  expect(tabs).not.toContain('bg-home-${')
  expect(section).not.toContain('bg-home-${')
  expect(empty).not.toContain('bg-home-${')
})
