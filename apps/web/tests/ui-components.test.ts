import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

test('PageHeader konsisten', () => {
  const s = read('../src/components/page-header.tsx')
  expect(s).toContain('PageHeader')
  expect(s).toContain('title')
})
test('EmptyState konsisten', () => {
  const s = read('../src/components/empty-state.tsx')
  expect(s).toContain('EmptyState')
  expect(s).toContain('actionHref')
})
