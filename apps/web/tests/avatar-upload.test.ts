import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('AvatarUpload kamera + galeri + upload', () => {
  const s = readFileSync(new URL('../src/components/avatar-upload.tsx', import.meta.url), 'utf8')
  expect(s).toContain("'use client'")
  expect(s).toContain('capture')
  expect(s.toLowerCase()).toContain('accept="image/*"')
  expect(s.toLowerCase()).toContain('kamera')
  expect(s.toLowerCase()).toContain('galeri')
})
