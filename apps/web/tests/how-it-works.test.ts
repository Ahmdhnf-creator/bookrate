import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('HowItWorks menampilkan cara kerja BookRate', () => {
  const s = readFileSync(new URL('../src/components/how-it-works.tsx', import.meta.url), 'utf8')
  expect(s.toLowerCase()).toContain('cari')
  expect(s.toLowerCase()).toContain('simpan')
  expect(s.toLowerCase()).toContain('nilai')
  expect(s.toLowerCase()).toContain('kelola')
})
