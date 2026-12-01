import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const web = new URL('../app/', import.meta.url)
const footer = readFileSync(new URL('../src/components/footer.tsx', import.meta.url), 'utf8')

const pages: [string, string][] = [
  ['about', 'About'],
  ['help', 'Help Center'],
  ['contact', 'Contact'],
  ['privacy', 'Privacy Policy'],
  ['terms', 'Terms of Service'],
]

test('footer placeholder pages exist + render "segera hadir" + link home', () => {
  for (const [slug, _label] of pages) {
    const src = readFileSync(new URL(`${slug}/page.tsx`, web), 'utf8')
    expect(src).toContain('segera hadir')
    expect(src).toContain('href="/"') // link back to home
    expect(src).not.toContain('BookRate')
  }
})

test('footer links include support placeholder routes (About omitted per HTML reference)', () => {
  expect(footer).toMatch(new RegExp("href: '/help'"))
  expect(footer).toMatch(new RegExp("href: '/contact'"))
  expect(footer).toMatch(new RegExp("href: '/privacy'"))
  expect(footer).toMatch(new RegExp("href: '/terms'"))
})

test('footer no BookRate', () => {
  expect(footer).not.toContain('BookRate')
})
