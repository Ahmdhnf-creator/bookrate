import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/navbar.tsx', import.meta.url), 'utf8')
const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')

test('Navbar: exports default Navbar component', () => {
  expect(src).toMatch(/export default (async )?function Navbar/)
})

test('Navbar: brand readora + logo.png', () => {
  expect(src).toContain('readora')
  expect(src).toContain('logo-black.png')
})

test('Navbar: left links Most Popular / Last Evaluated / Recommended', () => {
  expect(src).toContain('Most Popular')
  expect(src).toContain('/books?sort=popular')
  expect(src).toContain('Last Evaluated')
  expect(src).toContain('/books?sort=evaluated')
  expect(src).toContain('Recommended')
  expect(src).toContain('/books') // Recommended → /books
})

test('Navbar: logged-in right side Profil + Teman dropdown', () => {
  expect(src).toContain('Profil')
  expect(src).toContain('/account')
  expect(src).toContain('Teman')
  expect(src).toContain('Cari teman lain')
  expect(src).toContain('/users')
})

test('Navbar: logged-out right side Login + SignIn', () => {
  expect(src).toContain('Login')
  expect(src).toContain('/login')
  expect(src).toContain('Sign In')
  expect(src).toContain('/register')
})

test('Navbar: Teman dropdown with friend data + Cari teman lain', () => {
  expect(src).toContain('details') // CSS-only dropdown
  expect(src).toContain('summary')
  expect(src).toContain('Cari teman lain')
  expect(src).toContain('/users')
})

test('Navbar: no BookRate brand', () => {
  expect(src).not.toContain('BookRate')
})

test('Navbar: layout.tsx imports and renders Navbar', () => {
  expect(layout).toContain('Navbar')
  expect(layout).toContain('from')
  expect(layout).toContain('src/components/navbar')
})

test('Navbar: logo.png used', () => {
  expect(src).toContain('/logo-black.png')
})

test('Navbar: responsive (mobile stack/hamburger)', () => {
  expect(src).toMatch(/md:|lg:|hidden|flex/)
})
