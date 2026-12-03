import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const WEB_ROOT = join(import.meta.dirname, '..')

function collectSourceFiles(dir: string): string[] {
  const files: string[] = []
  function walk(d: string) {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, entry.name)
      if (entry.isDirectory()) {
        if (!['node_modules', '.git', '.next', 'public', 'docs', 'tests'].includes(entry.name)) {
          walk(full)
        }
      } else if (/\.(tsx?|md)$/.test(entry.name)) {
        files.push(full)
      }
    }
  }
  walk(dir)
  return files
}

const sourceFiles = collectSourceFiles(WEB_ROOT)

test('Brand rename: no "BookRate" (brand name) in source files after rename', () => {
  const violations: string[] = []
  for (const file of sourceFiles) {
    const content = readFileSync(file, 'utf8')
    // Check each line: match "BookRate" as brand name, but exclude package imports like "@bookrate/db"
    const lines = content.split('\n')
    let hasViolation = false
    for (const line of lines) {
      // Skip package import lines
      if (
        line.includes('@bookrate/') ||
        line.includes("'@bookrate/") ||
        line.includes('"@bookrate/')
      ) {
        continue
      }
      if (/\bBookRate\b/i.test(line)) {
        hasViolation = true
        break
      }
    }
    if (hasViolation) {
      violations.push(relative(WEB_ROOT, file))
    }
  }
  if (violations.length > 0) {
    console.log('Files still containing "BookRate" as brand:', violations.join(', '))
  }
  expect(violations.length).toBe(0)
})

test('Brand rename: "readora" appears in key files', () => {
  const keyFiles = ['app/layout.tsx', 'src/components/footer.tsx', 'src/components/navbar.tsx']
  for (const rel of keyFiles) {
    const content = readFileSync(join(WEB_ROOT, rel), 'utf8')
    expect(content.toLowerCase()).toContain('readora')
  }
})
