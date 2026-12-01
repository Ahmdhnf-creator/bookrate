import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')

test('Theme: home palette tokens added, old kalem tokens kept', () => {
  const norm = css.replace(/\s+/g, ' ')
  expect(norm).toMatch(/--color-home-purple:\s*#8957D8/i)
  expect(norm).toMatch(/--color-home-yellow:\s*#F5C542/i)
  expect(norm).toMatch(/--color-home-cream:\s*#FFF5E6/i)
  expect(norm).toMatch(/--color-home-deep-navy:\s*#1D243B/i)
  expect(norm).toMatch(/--color-home-deep-sapphire:\s*#1B3A5C/i)
  expect(norm).toMatch(/--color-home-turquoise:\s*#35BFC4/i)
  expect(norm).toMatch(/--color-home-coral:\s*#FF796C/i)
  expect(norm).toContain('--font-home-display')
  expect(norm).toContain('Playfair Display')
  expect(norm).toContain('DM Sans')
  expect(css).toContain('#5c7c6e') // kalem lama tetap
})

test('Theme: layout loads Google Fonts (Playfair + DM Sans + Material Symbols)', () => {
  expect(layout).toContain('fonts.googleapis.com')
  expect(layout).toContain('Playfair+Display')
  expect(layout).toContain('DM+Sans')
  expect(layout).toContain('Material+Symbols+Outlined')
  expect(css).toContain('.material-symbols-outlined')
})
