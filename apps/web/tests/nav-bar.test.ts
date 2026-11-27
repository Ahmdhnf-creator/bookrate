import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

describe('nav bar', () => {
  test('layout render NavBar hanya saat login', () => {
    const src = read('../app/layout.tsx')
    expect(src).toContain('NavBar')
    expect(src).toContain('getUserClaims')
  })

  test('nav-bar punya link utama + form logout', () => {
    const src = read('../src/components/nav-bar.tsx')
    expect(src).toContain('/books')
    expect(src).toContain('/books/new')
    expect(src).toContain('signOut')
    expect(src).toContain('<form')
  })

  test('server action signOut ada di file use server terpisah', () => {
    const src = read('../src/components/nav-actions.ts')
    expect(src).toContain("'use server'")
    expect(src).toContain('export async function signOut')
    expect(src).toContain("redirect('/login')")
  })

  test('nav-link client tandai halaman aktif via usePathname', () => {
    const src = read('../src/components/nav-link.tsx')
    expect(src).toContain("'use client'")
    expect(src).toContain('usePathname')
  })
})
