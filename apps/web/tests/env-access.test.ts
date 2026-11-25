import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const webDir = resolve(import.meta.dir, '..')
const sourceRoots = ['app', 'src']
const extensions = ['.ts', '.tsx']

function listSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      listSourceFiles(path, out)
    } else if (extensions.some((ext) => entry.endsWith(ext))) {
      out.push(path)
    }
  }
  return out
}

// Buang baris komentar: komentar yang menyebut pola ini sah saja,
// yang dilarang adalah penggunaannya di kode.
function isCodeLine(line: string): boolean {
  const trimmed = line.trim()
  return !trimmed.startsWith('//') && !trimmed.startsWith('*') && !trimmed.startsWith('/*')
}

describe('akses environment variable', () => {
  test('tidak ada akses dinamis process.env[key] di source web', () => {
    // Next.js hanya meng-inline referensi statis process.env.NEXT_PUBLIC_X.
    // Akses dinamis dibaca dari polyfill process.env yang kosong di browser,
    // sehingga nilainya tidak pernah sampai — lihat bug halaman login.
    const offenders: string[] = []

    for (const root of sourceRoots) {
      for (const file of listSourceFiles(join(webDir, root))) {
        const lines = readFileSync(file, 'utf8').split('\n')
        lines.forEach((line, index) => {
          if (isCodeLine(line) && line.includes('process.env[')) {
            offenders.push(`${relative(webDir, file)}:${index + 1}: ${line.trim()}`)
          }
        })
      }
    }

    expect(
      offenders,
      `akses env dinamis tidak akan di-inline Next.js ke browser:\n${offenders.join('\n')}`,
    ).toEqual([])
  })
})
