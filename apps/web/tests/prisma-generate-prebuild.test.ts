import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('apps/web build generates Prisma client before next build', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  // Vercel menjalankan `turbo run build` tanpa lifecycle prebuild yang andal,
  // jadi generate disisipkan inline di dalam script build:
  //   bunx prisma generate ... && next build
  const build: string = pkg.scripts.build
  const generate = 'bunx prisma generate --schema ../../packages/db/schema.prisma'
  expect(build.indexOf(generate)).toBe(0)
  expect(build.indexOf('next build')).toBeGreaterThan(build.indexOf(generate) + generate.length)
})
