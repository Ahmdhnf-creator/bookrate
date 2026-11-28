import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')
test('social routes exist', () => {
  expect(read('../app/users/page.tsx')).toContain('profiles')
  expect(read('../app/users/[username]/page.tsx')).toContain('toggleFollow')
  expect(read('../app/account/followers/page.tsx')).toContain('follows')
  expect(read('../app/account/following/page.tsx')).toContain('follows')
})
