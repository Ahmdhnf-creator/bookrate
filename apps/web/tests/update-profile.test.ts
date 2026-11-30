import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('updateProfile UPDATE own profiles', () => {
  const s = readFileSync(new URL('../app/account/actions.ts', import.meta.url), 'utf8')
  expect(s).toContain("'use server'")
  expect(s).toContain('updateProfile')
  expect(s).toContain('profiles.update')
  expect(s).toContain('display_name')
  expect(s).toContain('avatar_url')
  expect(s).toContain('username')
})
