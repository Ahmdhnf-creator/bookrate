import { describe, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const webDir = resolve(import.meta.dir, '..')

function readLocalEnv(key: string): string {
  const raw = readFileSync(join(webDir, '.env.local'), 'utf8')
  const line = raw.split('\n').find((l) => l.startsWith(`${key}=`))
  if (!line) throw new Error(`.env.local tidak memuat ${key}`)
  return line.slice(key.length + 1).trim()
}

function collectJsFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) collectJsFiles(path, out)
    else if (entry.name.endsWith('.js')) out.push(path)
  }
  return out
}

describe('inlining NEXT_PUBLIC_ ke bundle client', () => {
  test('chunk client memuat nilai asli NEXT_PUBLIC_SUPABASE_URL', () => {
    // Bangun aplikasi: Next.js hanya meng-inline akses statis process.env.NEXT_PUBLIC_X.
    // `bun test` menyetel NODE_ENV=test, dan loader env Next melewati .env.local
    // saat NODE_ENV=test — jadi paksa production agar build memakai .env.local.
    execFileSync('node', ['node_modules/next/dist/bin/next', 'build'], {
      cwd: webDir,
      stdio: 'pipe',
      encoding: 'utf8',
      timeout: 600_000,
      env: { ...process.env, NODE_ENV: 'production' },
    })

    const url = readLocalEnv('NEXT_PUBLIC_SUPABASE_URL')
    const chunks = collectJsFiles(join(webDir, '.next', 'static'))
    expect(chunks.length).toBeGreaterThan(0)

    const withUrl = chunks.filter((file) => readFileSync(file, 'utf8').includes(url))
    expect(
      withUrl.length,
      `hanya ${withUrl.length}/${chunks.length} chunk client yang memuat NEXT_PUBLIC_SUPABASE_URL — browser tidak menerima nilainya`,
    ).toBeGreaterThan(0)
  }, 600_000)
})
