import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Turbo (mode strict, default v2) hanya meneruskan env var yang terdeklarasi
// ke task. Vercel memperingatkan: "DATABASE_URL ... missing from turbo.json.
// These variables WILL NOT be available to your application" — akibatnya
// `prisma generate` di dalam script build gagal dengan PrismaConfigEnvError
// (prisma.config.ts memanggil env('DATABASE_URL') secara eager).
const BUILD_ENV = [
  'DATABASE_URL',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
]

describe('deklarasi env var build di turbo.json', () => {
  const turboPath = resolve(import.meta.dir, '../../../turbo.json')
  const turbo = JSON.parse(readFileSync(turboPath, 'utf8'))

  test('task build mendeclarasikan semua env var yang dibutuhkan saat build', () => {
    const declared: string[] = turbo.tasks.build.env ?? []
    const missing = BUILD_ENV.filter((name) => !declared.includes(name))

    expect(
      missing,
      `env var berikut tidak dideklarasikan di turbo.json tasks.build.env, ` +
        `sehingga turbo strict mode membuangnya dari environment build:\n` +
        missing.map((name) => `  - ${name}`).join('\n'),
    ).toEqual([])
  })
})
