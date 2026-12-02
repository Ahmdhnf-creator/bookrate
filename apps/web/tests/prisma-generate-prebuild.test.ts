import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('apps/web prebuild generates Prisma client before build', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  expect(pkg.scripts.prebuild).toBe('bunx prisma generate --schema ../../packages/db/schema.prisma')
})
